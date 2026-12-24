import type { Card } from "@/lib/card";

/** Where cards live. Methods that take a key resolve to null or false when it is wrong. */
export interface CardStore {
  create(): Promise<{ id: string; key: string }>;
  getForEdit(id: string, key: string): Promise<{ card: Card; token: string | null } | null>;
  save(id: string, key: string, card: Card): Promise<boolean>;
  publish(id: string, key: string): Promise<string | null>;
  getLive(token: string): Promise<Card | null>;
  putPhoto(path: string, bytes: Uint8Array, mime: string): Promise<void>;
  /** The photo as a response: a redirect to storage, or the bytes themselves. */
  servePhoto(path: string): Promise<Response>;
}
