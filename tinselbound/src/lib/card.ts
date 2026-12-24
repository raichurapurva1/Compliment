import { z } from "zod";

export const LIMITS = { name: 40, title: 60, caption: 200, photoCaption: 120, letter: 6000, wish: 160, songs: 3, photos: 12 };

const text = (max: number) => z.string().max(max);
// "" (no photo yet) or "<card id>/<file id>.jpg"
const photoPath = z.string().regex(/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/);

export const songSchema = z.object({
  videoId: z.string().regex(/^[\w-]{11}$/),
  title: text(200),
  artist: text(200),
});

export const cardSchema = z.object({
  recipient: text(LIMITS.name),
  creator: text(LIMITS.name),
  songs: z.array(songSchema).max(LIMITS.songs),
  letter: text(LIMITS.letter),
  wishes: z.array(text(LIMITS.wish)).length(3),
  moments: z
    .array(z.object({ photo: z.union([z.literal(""), photoPath]), title: text(LIMITS.title), caption: text(LIMITS.caption) }))
    .length(3),
  photos: z.array(z.object({ photo: photoPath, caption: text(LIMITS.photoCaption) })).max(LIMITS.photos),
});

export type Card = z.infer<typeof cardSchema>;
export type Song = z.infer<typeof songSchema>;
export type Moment = Card["moments"][number];
export type Photo = Card["photos"][number];

export const emptyCard = (): Card => ({
  recipient: "",
  creator: "",
  songs: [],
  letter: "",
  wishes: ["", "", ""],
  moments: [0, 1, 2].map(() => ({ photo: "", title: "", caption: "" })),
  photos: [],
});

/** Every photo a card uses has to live in that card's own folder. */
export function photosBelongTo(id: string, card: Card) {
  return [...card.moments, ...card.photos].every((p) => !p.photo || p.photo.startsWith(`${id}/`));
}

export const photoUrl = (path: string) => (path.startsWith("/") ? path : `/media/${path}`);

export type GiftId = "memories" | "song" | "message";

export const filledMoments = (card: Card) => card.moments.filter((m) => m.photo || m.title.trim() || m.caption.trim());
export const filledWishes = (card: Card) => card.wishes.filter((w) => w.trim());

/** Sections left empty simply don't become a gift. */
export function giftsIn(card: Card): GiftId[] {
  const gifts: GiftId[] = [];
  if (filledMoments(card).length) gifts.push("memories");
  if (card.songs.length) gifts.push("song");
  if (card.letter.trim() || card.photos.length) gifts.push("message");
  return gifts;
}

/** What stops a card from being shared, or null when it is ready. */
export function publishBlocker(card: Card): { step: number; message: string } | null {
  if (!card.recipient.trim() || !card.creator.trim()) return { step: 0, message: "Add both names first" };
  if (!giftsIn(card).length) return { step: 1, message: "Add a memory, a song or a letter first" };
  return null;
}

/** Optional parts still empty, listed before sharing so nothing is forgotten. */
export function missingParts(card: Card) {
  const out: { step: number; label: string }[] = [];
  const moments = card.moments.filter((m) => m.photo).length;
  if (moments < 3) out.push({ step: 1, label: moments ? `${3 - moments} of 3 moment photos` : "The three moments" });
  if (!card.songs.length) out.push({ step: 2, label: "A song" });
  if (!card.letter.trim()) out.push({ step: 3, label: "The letter" });
  if (!card.photos.length) out.push({ step: 4, label: "Gallery photos" });
  const wishes = filledWishes(card).length;
  if (wishes < 3) out.push({ step: 5, label: wishes ? `${3 - wishes} of 3 wishes` : "The three wishes" });
  return out;
}
