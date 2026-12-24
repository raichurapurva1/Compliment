"use client";

import { useSyncExternalStore } from "react";
import { cardSchema, emptyCard, type Card } from "@/lib/card";

/**
 * The card being made. Every keystroke is kept in this browser straight away and sent to the
 * server a moment later, so neither a refresh nor a lost connection loses work.
 */
type Saving = "idle" | "saving" | "saved" | "offline" | "rejected";
type Persisted = { id: string | null; key: string | null; token: string | null; card: Card; step: number; dirty: boolean };
export type DraftState = Persisted & { ready: boolean; saving: Saving; notice: string | null };

const STORAGE = "tinselbound:draft";
const blank = (): Persisted => ({ id: null, key: null, token: null, card: emptyCard(), step: 0, dirty: false });
const SERVER: DraftState = { ...blank(), ready: false, saving: "idle", notice: null };

let state: DraftState = SERVER;
let started = false;
let timer: ReturnType<typeof setTimeout> | undefined;
let creating: Promise<{ id: string; key: string }> | null = null;
let flushing: Promise<boolean> | null = null;
const listeners = new Set<() => void>();

function set(patch: Partial<DraftState>) {
  state = { ...state, ...patch };
  if (state.ready) {
    const { id, key, token, card, step, dirty } = state;
    try {
      localStorage.setItem(STORAGE, JSON.stringify({ id, key, token, card, step, dirty }));
    } catch {
      // Private browsing or full storage: the server copy still works.
    }
  }
  listeners.forEach((l) => l());
}

function readLocal(): Persisted {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE) ?? "null");
    const card = cardSchema.safeParse(raw?.card);
    if (raw && card.success) return { ...blank(), ...raw, card: card.data };
  } catch {}
  return blank();
}

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}, key?: string | null): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { ...init, headers: { ...init.headers, ...(key ? { "x-edit-key": key } : {}) } });
  } catch {
    throw new ApiError("You seem to be offline. Try again when you're connected.", 0);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error ?? "Something went wrong. Try again.", res.status);
  return body;
}

async function start() {
  const params = new URLSearchParams(location.search);
  const local = readLocal();
  const link = location.hash.match(/^#([0-9a-f-]{36})\.([\w-]{20,100})$/);

  if (link) {
    // Opened from a private edit link. Take the key out of the address bar.
    history.replaceState(null, "", location.pathname);
    const [, id, key] = link;
    if (local.id !== id) {
      try {
        const found = await request<{ card: Card; token: string | null }>(`/api/cards/${id}`, {}, key);
        set({ ...blank(), id, key, ...found, ready: true, saving: "saved" });
      } catch (e) {
        set({ ...local, ready: true, notice: (e as Error).message });
      }
      return;
    }
  }

  if (!local.id && !local.dirty) {
    // /create?for=Nupur&from=Purva fills in the names on a fresh card.
    local.card.recipient = (params.get("for") ?? "").slice(0, 40);
    local.card.creator = (params.get("from") ?? "").slice(0, 40);
    local.dirty = Boolean(local.card.recipient || local.card.creator);
  }
  set({ ...local, ready: true });
  if (local.dirty) return void flush();
  if (local.id) {
    try {
      const found = await request<{ card: Card; token: string | null }>(`/api/cards/${local.id}`, {}, local.key);
      // Someone may have started typing while this was loading. Their words win.
      if (!state.dirty) set({ ...found, saving: "saved" });
    } catch {}
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started) {
    started = true;
    void start();
    window.addEventListener("online", () => state.dirty && void flush());
    document.addEventListener("visibilitychange", () => document.hidden && state.dirty && void flush());
  }
  return () => void listeners.delete(listener);
}

export const useDraft = () => useSyncExternalStore(subscribe, () => state, () => SERVER);

async function ensureCreated() {
  if (state.id && state.key) return { id: state.id, key: state.key };
  creating ??= request<{ id: string; key: string }>("/api/cards", { method: "POST" }).finally(() => (creating = null));
  const made = await creating;
  if (!state.id) set(made);
  return { id: state.id!, key: state.key! };
}

/** Sends the latest card. Saves never overlap, so an older one can't land last. */
export function flush(): Promise<boolean> {
  clearTimeout(timer);
  flushing ??= (async () => {
    try {
      while (state.dirty) {
        set({ saving: "saving" });
        const { id, key } = await ensureCreated();
        const card = state.card;
        await request(`/api/cards/${id}`, { method: "PUT", body: JSON.stringify(card), headers: { "Content-Type": "application/json" } }, key);
        if (state.card === card) set({ dirty: false });
      }
      set({ saving: "saved" });
      return true;
    } catch (e) {
      const status = (e as ApiError).status;
      const temporary = !status || status >= 500;
      set({ saving: temporary ? "offline" : "rejected" });
      if (temporary) {
        clearTimeout(timer);
        timer = setTimeout(() => void flush(), 8000);
      }
      return false;
    } finally {
      flushing = null;
    }
  })();
  return flushing;
}

export function edit(change: (card: Card) => Card) {
  set({ card: change(state.card), dirty: true, saving: "saving" });
  clearTimeout(timer);
  timer = setTimeout(() => void flush(), 700);
}

export const goToStep = (step: number) => set({ step });
export const dismissNotice = () => set({ notice: null });
export const startOver = () => {
  clearTimeout(timer);
  set({ ...blank(), saving: "idle", notice: null });
};

/** Uploads one photo and returns its path. */
export async function uploadPhoto(blob: Blob): Promise<string> {
  const { id, key } = await ensureCreated();
  const { path } = await request<{ path: string }>(`/api/cards/${id}/photos`, { method: "POST", body: blob }, key);
  return path;
}

export async function publish(): Promise<void> {
  if (!(await flush())) throw new ApiError("The latest changes haven't saved yet. Check your connection and try again.", 0);
  const { id, key } = await ensureCreated();
  const { token } = await request<{ token: string }>(`/api/cards/${id}/publish`, { method: "POST" }, key);
  set({ token });
}
