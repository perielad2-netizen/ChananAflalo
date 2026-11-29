import net from "node:net";
import tls from "node:tls";
import { logEvent } from "@/lib/env";

const TIMEOUT_MS = 8000;

export type InquiryLetterInput = {
  name: string;
  contact: string;
  topic: string;
  message: string;
  preferredMethod: string;
};

export type SmtpConfig = {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
};

function mailbox(value: string) {
  return /^[^\s@<>"]+@[^\s@<>"]+$/.test(value);
}

export function inquiryLetter(input: InquiryLetterInput) {
  const method = input.preferredMethod === "PHONE" ? "טלפון" : input.preferredMethod === "EMAIL" ? "דוא״ל" : "טלפון או דוא״ל";
  return {
    subject: "פנייה חדשה מהאתר",
    text: [
      "פנייה חדשה מהאתר",
      "",
      `שם: ${input.name}`,
      `פרט קשר: ${input.contact}`,
      `תחום: ${input.topic || "לא נבחר"}`,
      `אופן קשר: ${method}`,
      "",
      "ההודעה:",
      input.message || "לא נכתבה הודעה.",
    ].join("\n"),
  };
}

export function readSmtpConfig(env: Record<string, string | undefined> = process.env): SmtpConfig | null {
  const host = (env.SMTP_HOST ?? "").trim();
  const user = (env.SMTP_USER ?? "").trim();
  const pass = env.SMTP_PASSWORD ?? "";
  const from = (env.SMTP_FROM ?? "").trim() || user;
  const port = Number(env.SMTP_PORT || "587");
  if (!host || !user || !pass || !mailbox(from)) return null;
  if (!Number.isInteger(port) || port < 1 || port > 65535) return null;
  return { host, port, user, pass, from };
}

export async function deliverInquiry(input: InquiryLetterInput & { to: string }) {
  const config = readSmtpConfig();
  const to = input.to.trim();
  if (!config || !mailbox(to)) return;
  const letter = inquiryLetter(input);
  try {
    await sendSmtp(config, { to, subject: letter.subject, text: letter.text });
    logEvent("inquiry_mail_sent");
  } catch {
    logEvent("inquiry_mail_failed");
  }
}

function sendSmtp(config: SmtpConfig, mail: { to: string; subject: string; text: string }) {
  return new Promise<void>((resolve, reject) => {
    let settled = false;
    let buffer = "";
    let stage = "greeting";
    const socket = config.port === 465
      ? tls.connect({ host: config.host, port: config.port, servername: config.host })
      : net.connect({ host: config.host, port: config.port });
    let secure: net.Socket | tls.TLSSocket = socket;
    const timer = setTimeout(() => finish(new Error("smtp_timeout")), TIMEOUT_MS);

    function finish(error?: Error) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      secure.destroy();
      if (error) reject(error);
      else resolve();
    }

    function write(line: string) {
      secure.write(`${line}\r\n`);
    }

    function fail(error: Error) {
      finish(error);
      return false;
    }

    function onData(chunk: Buffer) {
      buffer += chunk.toString("utf8");
      const lines = buffer.split("\r\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (line.length >= 4 && line[3] === "-") continue;
        if (!line) continue;
        if (!handle(Number(line.slice(0, 3)))) return;
      }
    }

    function handle(code: number) {
      if (stage === "greeting") {
        if (code !== 220) return fail(new Error("smtp_greeting"));
        stage = config.port === 465 ? "ehlo-secure" : "ehlo";
        write("EHLO chanan-aflalo");
        return true;
      }
      if (stage === "ehlo") {
        if (code !== 250) return fail(new Error("smtp_ehlo"));
        stage = "starttls";
        write("STARTTLS");
        return true;
      }
      if (stage === "starttls") {
        if (code !== 220) return fail(new Error("smtp_starttls"));
        stage = "ehlo-secure";
        buffer = "";
        const upgraded = tls.connect({ socket, servername: config.host }, () => {
          secure = upgraded;
          upgraded.on("data", onData);
          write("EHLO chanan-aflalo");
        });
        upgraded.on("error", (error) => fail(error));
        socket.removeListener("data", onData);
        return true;
      }
      if (stage === "ehlo-secure") {
        if (code !== 250) return fail(new Error("smtp_ehlo"));
        stage = "auth";
        write("AUTH LOGIN");
        return true;
      }
      if (stage === "auth") {
        if (code !== 334) return fail(new Error("smtp_auth"));
        stage = "user";
        write(Buffer.from(config.user).toString("base64"));
        return true;
      }
      if (stage === "user") {
        if (code !== 334) return fail(new Error("smtp_user"));
        stage = "pass";
        write(Buffer.from(config.pass).toString("base64"));
        return true;
      }
      if (stage === "pass") {
        if (code !== 235) return fail(new Error("smtp_pass"));
        stage = "from";
        write(`MAIL FROM:<${config.from}>`);
        return true;
      }
      if (stage === "from") {
        if (code !== 250) return fail(new Error("smtp_from"));
        stage = "to";
        write(`RCPT TO:<${mail.to}>`);
        return true;
      }
      if (stage === "to") {
        if (code !== 250) return fail(new Error("smtp_to"));
        stage = "data";
        write("DATA");
        return true;
      }
      if (stage === "data") {
        if (code !== 354) return fail(new Error("smtp_data"));
        stage = "body";
        const subject = `=?UTF-8?B?${Buffer.from(mail.subject, "utf8").toString("base64")}?=`;
        const body = Buffer.from(mail.text, "utf8").toString("base64").replace(/.{1,76}/g, "$&\r\n");
        secure.write(
          `From: <${config.from}>\r\nTo: <${mail.to}>\r\nSubject: ${subject}\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${body}\r\n.\r\n`,
        );
        return true;
      }
      if (stage === "body") {
        if (code !== 250) return fail(new Error("smtp_body"));
        write("QUIT");
        finish();
        return true;
      }
      return fail(new Error("smtp_unexpected"));
    }

    socket.on("data", onData);
    socket.on("error", (error) => fail(error));
  });
}
