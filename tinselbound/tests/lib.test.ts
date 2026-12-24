import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { cardSchema, emptyCard, giftsIn, missingParts, photosBelongTo, publishBlocker } from "@/lib/card";
import { sniffImage } from "@/lib/image-type";
import { localStore } from "@/lib/store/local";
import { parseYouTubeId } from "@/lib/youtube";

describe("parseYouTubeId", () => {
  it.each([
    "https://www.youtube.com/watch?v=yXQViqx6GMY",
    "https://youtu.be/yXQViqx6GMY?si=abc",
    "youtube.com/watch?list=x&v=yXQViqx6GMY&t=10",
    "https://m.youtube.com/watch?v=yXQViqx6GMY",
    "https://music.youtube.com/watch?v=yXQViqx6GMY",
    "https://youtube.com/shorts/yXQViqx6GMY",
  ])("accepts %s", (url) => expect(parseYouTubeId(url)).toBe("yXQViqx6GMY"));
  it.each(["", "hello", "https://vimeo.com/123", "https://youtube.com/@someone", "https://evil.com/watch?v=yXQViqx6GMY", "https://youtu.be/short"])(
    "rejects %s",
    (url) => expect(parseYouTubeId(url)).toBeNull(),
  );
});

describe("card rules", () => {
  it("needs names and at least one gift", () => {
    const card = emptyCard();
    expect(publishBlocker(card)?.step).toBe(0);
    card.recipient = "A";
    card.creator = "B";
    expect(publishBlocker(card)?.step).toBe(1);
    card.letter = "Hello";
    expect(publishBlocker(card)).toBeNull();
    expect(giftsIn(card)).toEqual(["message"]);
    expect(missingParts(card).map((m) => m.step)).toEqual([1, 2, 4, 5]);
  });
  it("rejects photos from outside the card", () => {
    const id = "11111111-1111-4111-8111-111111111111";
    const card = emptyCard();
    card.moments[0].photo = `22222222-2222-4222-8222-222222222222/${id}.jpg`;
    expect(cardSchema.safeParse(card).success).toBe(true);
    expect(photosBelongTo(id, card)).toBe(false);
    card.moments[0].photo = "https://evil.com/x.jpg";
    expect(cardSchema.safeParse(card).success).toBe(false);
  });
});

it("reads file types from bytes, not names", () => {
  expect(sniffImage(new Uint8Array([0xff, 0xd8, 0xff, ...Array(12).fill(0)]))?.ext).toBe("jpg");
  expect(sniffImage(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
});

it("local store: the key guards edits and a card is private until published", async () => {
  const store = localStore(await mkdtemp(path.join(tmpdir(), "tinsel-")));
  const { id, key } = await store.create();
  const card = { ...emptyCard(), recipient: "A", creator: "B" };
  expect(await store.save(id, "wrong", card)).toBe(false);
  expect(await store.save(id, key, card)).toBe(true);
  expect((await store.getForEdit(id, key))?.token).toBeNull();
  const token = await store.publish(id, key);
  expect(await store.getLive(token!)).toEqual(card);
  expect(await store.getLive("nope")).toBeNull();
});
