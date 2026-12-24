import { credentials, fail, guarded, NOT_YOURS } from "@/lib/api";
import { publishBlocker } from "@/lib/card";
import { getStore } from "@/lib/store";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = credentials((await params).id, request);
  if (!auth) return fail(404, NOT_YOURS);
  return guarded(async () => {
    const store = getStore();
    const found = await store.getForEdit(auth.id, auth.key);
    if (!found) return fail(404, NOT_YOURS);
    const blocker = publishBlocker(found.card);
    if (blocker) return fail(400, blocker.message);
    const token = await store.publish(auth.id, auth.key);
    return token ? Response.json({ token }) : fail(404, NOT_YOURS);
  });
}
