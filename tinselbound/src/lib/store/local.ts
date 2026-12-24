import "server-only";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { emptyCard, type Card } from "@/lib/card";
import { sniffImage } from "@/lib/image-type";
import type { CardStore } from "./types";

type Row = { token: string; keyHash: string; live: boolean; card: Card };
const hash = (key: string) => createHash("sha256").update(key).digest("hex");

/** Development store: JSON files and photos on disk, no account needed. */
export function localStore(root: string): CardStore {
  const cards = path.join(root, "cards");
  const photos = path.join(root, "photos");
  const file = (id: string) => path.join(cards, `${id}.json`);

  async function read(id: string): Promise<Row | null> {
    try {
      return JSON.parse(await readFile(file(id), "utf8"));
    } catch {
      return null;
    }
  }
  async function write(id: string, row: Row) {
    await mkdir(cards, { recursive: true });
    const tmp = `${file(id)}.${randomUUID()}.tmp`;
    await writeFile(tmp, JSON.stringify(row));
    await rename(tmp, file(id));
  }
  async function owned(id: string, key: string) {
    const row = await read(id);
    return row && row.keyHash === hash(key) ? row : null;
  }

  return {
    async create() {
      const id = randomUUID();
      const key = randomBytes(32).toString("base64url");
      await write(id, { token: randomBytes(16).toString("base64url"), keyHash: hash(key), live: false, card: emptyCard() });
      return { id, key };
    },
    async getForEdit(id, key) {
      const row = await owned(id, key);
      return row && { card: row.card, token: row.live ? row.token : null };
    },
    async save(id, key, card) {
      const row = await owned(id, key);
      if (!row) return false;
      await write(id, { ...row, card });
      return true;
    },
    async publish(id, key) {
      const row = await owned(id, key);
      if (!row) return null;
      await write(id, { ...row, live: true });
      return row.token;
    },
    async getLive(token) {
      const names = await readdir(cards).catch(() => [] as string[]);
      for (const name of names.filter((n) => n.endsWith(".json"))) {
        const row = await read(name.slice(0, -5));
        if (row?.live && row.token === token) return row.card;
      }
      return null;
    },
    async putPhoto(name, bytes) {
      const target = path.join(photos, name);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, bytes);
    },
    async servePhoto(name) {
      try {
        const bytes = new Uint8Array(await readFile(path.join(photos, name)));
        return new Response(bytes, {
          headers: {
            "Content-Type": sniffImage(bytes)?.mime ?? "application/octet-stream",
            "Cache-Control": "private, max-age=31536000, immutable",
          },
        });
      } catch {
        return new Response("Not found", { status: 404 });
      }
    },
  };
}
