import { queryOne } from "@/lib/db/client";

/** Uploaded photos. An id never changes its contents, so browsers and the CDN can keep them. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[\w-]{36}$/.test(id)) return new Response("Not found", { status: 404 });
  try {
    const row = await queryOne<{ mime: string; data: string }>(`SELECT mime, encode(bytes, 'base64') AS data FROM cms_media WHERE id = $1`, [id]);
    if (!row) return new Response("Not found", { status: 404 });
    return new Response(new Uint8Array(Buffer.from(row.data, "base64")), {
      headers: { "Content-Type": row.mime, "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable", "Content-Security-Policy": "default-src 'none'" },
    });
  } catch { return new Response("Not available", { status: 503 }); }
}
