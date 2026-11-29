import { readFile } from "node:fs/promises";
import { getCurrentAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { safeMediaPath } from "@/lib/media";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const article = await db.article.findUnique({ where: { id } });
  if (!article || !article.documentPath) return new Response(null, { status: 404 });
  if (article.status !== "PUBLISHED") {
    const admin = await getCurrentAdmin();
    if (!admin) return new Response(null, { status: 404 });
  }
  const full = safeMediaPath(article.documentPath);
  if (!full) return new Response(null, { status: 404 });
  try {
    const bytes = await readFile(full);
    const filename = encodeURIComponent(article.documentName || "document.pdf");
    return new Response(bytes, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="document.pdf"; filename*=UTF-8''${filename}`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
