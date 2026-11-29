import { readFile } from "node:fs/promises";
import { db } from "@/lib/db";
import { safeMediaPath } from "@/lib/media";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[a-z0-9]{8,40}$/i.test(id)) return new Response(null, { status: 404 });
  const media = await db.media.findUnique({ where: { id } });
  if (!media) return new Response(null, { status: 404 });
  const full = safeMediaPath(media.storedName);
  if (!full) return new Response(null, { status: 404 });
  try {
    const bytes = await readFile(full);
    return new Response(bytes, {
      headers: {
        "Content-Type": media.mime,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
