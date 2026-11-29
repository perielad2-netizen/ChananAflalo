import { mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { db } from "@/lib/db";
import { imageKind, isPdf } from "@/lib/security";

const MAX_IMAGE = 5 * 1024 * 1024;
const MAX_PDF = 10 * 1024 * 1024;

export function mediaDir() {
  return path.resolve(/*turbopackIgnore: true*/ process.env.MEDIA_DIR || "./data/media");
}

export function safeMediaPath(storedName: string) {
  if (!/^[a-zA-Z0-9_-]+\.(webp|pdf)$/.test(storedName)) return null;
  const root = mediaDir();
  const full = path.resolve(root, storedName);
  if (!full.startsWith(root + path.sep)) return null;
  return full;
}

export async function saveImage(file: File, alt: string) {
  if (file.size <= 0 || file.size > MAX_IMAGE) return { ok: false as const, message: "התמונה גדולה מדי או ריקה. הגודל המרבי הוא 5MB." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = imageKind(bytes);
  if (!kind) return { ok: false as const, message: "ניתן להעלות תמונת JPEG‏, PNG או WebP בלבד." };
  const media = await db.media.create({
    data: { storedName: "pending", originalName: file.name.slice(0, 180), alt: alt.slice(0, 180), mime: "image/webp", size: 0 },
  });
  const storedName = `${media.id}.webp`;
  await mkdir(mediaDir(), { recursive: true });
  const output = await sharp(bytes, { failOn: "error" }).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  await writeFile(path.join(mediaDir(), storedName), output);
  const saved = await db.media.update({ where: { id: media.id }, data: { storedName, size: output.length } });
  return { ok: true as const, media: saved };
}

export async function savePdf(file: File) {
  if (file.size <= 0 || file.size > MAX_PDF) return { ok: false as const, message: "המסמך גדול מדי. הגודל המרבי הוא 10MB." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isPdf(bytes)) return { ok: false as const, message: "ניתן לצרף קובץ PDF בלבד." };
  const id = crypto.randomUUID();
  const storedName = `${id}.pdf`;
  await mkdir(mediaDir(), { recursive: true });
  await writeFile(path.join(mediaDir(), storedName), bytes);
  return { ok: true as const, storedName, originalName: file.name.slice(0, 180) };
}

export async function removeStoredFile(storedName: string) {
  const full = safeMediaPath(storedName);
  if (!full) return;
  await rm(full, { force: true });
}
