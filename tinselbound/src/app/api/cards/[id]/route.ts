import { credentials, fail, guarded, NOT_YOURS } from "@/lib/api";
import { cardSchema, photosBelongTo } from "@/lib/card";
import { getStore } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Ctx) {
  const auth = credentials((await params).id, request);
  if (!auth) return fail(404, NOT_YOURS);
  return guarded(async () => {
    const found = await getStore().getForEdit(auth.id, auth.key);
    return found ? Response.json(found, { headers: { "Cache-Control": "no-store" } }) : fail(404, NOT_YOURS);
  });
}

export async function PUT(request: Request, { params }: Ctx) {
  const auth = credentials((await params).id, request);
  if (!auth) return fail(404, NOT_YOURS);
  const parsed = cardSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !photosBelongTo(auth.id, parsed.data)) return fail(400, "Something in the card isn't valid");
  return guarded(async () =>
    (await getStore().save(auth.id, auth.key, parsed.data)) ? Response.json({ ok: true }) : fail(404, NOT_YOURS),
  );
}
