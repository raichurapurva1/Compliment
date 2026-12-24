import "server-only";
import path from "node:path";
import { localStore } from "./local";
import { supabaseStore } from "./supabase";
import type { CardStore } from "./types";

let store: CardStore | undefined;

export function getStore(): CardStore {
  if (store) return store;
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = process.env;
  if (url && key) store = supabaseStore(url, key);
  else if (process.env.VERCEL) {
    // Vercel's disk is wiped between requests, so saving there would silently lose cards.
    throw new Error("Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY before deploying");
  } else store = localStore(path.join(/*turbopackIgnore: true*/ process.cwd(), ".data"));
  return store;
}
