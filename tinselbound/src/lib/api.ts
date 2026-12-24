import "server-only";

export const fail = (status: number, error: string) => Response.json({ error }, { status });

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** The card id from the path and the edit key from the header, or null if either is malformed. */
export function credentials(id: string, request: Request) {
  const key = request.headers.get("x-edit-key") ?? "";
  return UUID.test(id) && key.length >= 20 && key.length <= 100 ? { id, key } : null;
}

/** Turns storage failures into a readable answer and keeps the detail in the server log. */
export async function guarded(work: () => Promise<Response>) {
  try {
    return await work();
  } catch (error) {
    console.error(error);
    return fail(503, "We couldn't reach storage. Try again in a moment.");
  }
}

export const NOT_YOURS = "This edit link doesn't open a card";
