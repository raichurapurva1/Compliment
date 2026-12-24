import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Card } from "@/lib/card";
import type { CardStore } from "./types";

const BUCKET = "card-photos";

export function supabaseStore(url: string, publishableKey: string): CardStore {
  const db = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });

  async function call<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
    const { data, error } = await db.rpc(fn, args);
    if (error) throw new Error(`${fn}: ${error.message}`);
    return data as T;
  }

  return {
    create: () => call("create_recap"),
    getForEdit: (id, key) => call("get_recap_for_edit", { p_id: id, p_key: key }),
    save: (id, key, card) => call("save_recap", { p_id: id, p_key: key, p_card: card }),
    publish: (id, key) => call("publish_recap", { p_id: id, p_key: key }),
    getLive: (token) => call<Card | null>("get_live_recap", { p_token: token }),
    async putPhoto(path, bytes, mime) {
      const { error } = await db.storage.from(BUCKET).upload(path, bytes, { contentType: mime, cacheControl: "31536000" });
      if (error) throw new Error(`upload: ${error.message}`);
    },
    async servePhoto(path) {
      const { data } = db.storage.from(BUCKET).getPublicUrl(path);
      return new Response(null, {
        status: 307,
        headers: { Location: data.publicUrl, "Cache-Control": "private, max-age=86400" },
      });
    },
  };
}
