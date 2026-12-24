import { guarded } from "@/lib/api";
import { getStore } from "@/lib/store";

export const POST = () => guarded(async () => Response.json(await getStore().create(), { status: 201 }));
