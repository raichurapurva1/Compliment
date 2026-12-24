import { randomUUID } from "node:crypto";
import { credentials, fail, guarded, NOT_YOURS } from "@/lib/api";
import { sniffImage } from "@/lib/image-type";
import { getStore } from "@/lib/store";

const MAX_BYTES = 4 * 1024 * 1024;
const TOO_BIG = "That photo is too large. Try one under 4 MB.";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = credentials((await params).id, request);
  if (!auth) return fail(404, NOT_YOURS);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return fail(413, TOO_BIG);
  return guarded(async () => {
    const store = getStore();
    if (!(await store.getForEdit(auth.id, auth.key))) return fail(404, NOT_YOURS);
    const bytes = new Uint8Array(await request.arrayBuffer());
    if (bytes.length > MAX_BYTES) return fail(413, TOO_BIG);
    const type = sniffImage(bytes);
    if (!type) return fail(415, "Use a JPEG, PNG or WebP photo");
    const path = `${auth.id}/${randomUUID()}.${type.ext}`;
    await store.putPhoto(path, bytes, type.mime);
    return Response.json({ path }, { status: 201 });
  });
}
