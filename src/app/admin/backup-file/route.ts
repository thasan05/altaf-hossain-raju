import { requireAdminSession } from "@/lib/auth/session";
import { getDrafts } from "@/lib/cms/store";

export async function GET() {
  await requireAdminSession();
  const day = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify({ version: 1, savedAt: new Date().toISOString(), content: await getDrafts() }, null, 2), {
    headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="site-backup-${day}.json"`, "Cache-Control": "no-store" },
  });
}
