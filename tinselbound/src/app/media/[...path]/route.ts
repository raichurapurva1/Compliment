import { guarded } from "@/lib/api";
import { getStore } from "@/lib/store";

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join("/");
  if (!/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(path)) return new Response("Not found", { status: 404 });
  return guarded(() => getStore().servePhoto(path));
}
