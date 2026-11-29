export type FormState = {
  ok: boolean;
  message: string;
};

export const idleForm: FormState = { ok: true, message: "" };

export type InquiryState = {
  ok: boolean;
  message: string;
  errors: Record<string, string>;
};

export const inquiryInitial: InquiryState = { ok: false, message: "", errors: {} };

export function readText(formData: FormData, key: string, max = 20_000) {
  const value = formData.get(key);
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

export function checked(formData: FormData, key: string) {
  return formData.get(key) === "on" || formData.get(key) === "yes";
}
