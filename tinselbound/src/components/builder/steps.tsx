"use client";

import { ArrowDown, ArrowUp, ImagePlus, LoaderCircle, Trash2 } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";
import { LIMITS, photoUrl, type Card, type Moment, type Song } from "@/lib/card";
import { edit } from "@/lib/draft";
import { captionIdeas, letters, wishIdeas } from "@/lib/templates";
import { parseYouTubeId, thumbnail } from "@/lib/youtube";
import { ACCEPT, PhotoInput, sendPhoto } from "./photo-input";

type StepProps = { card: Card };
const who = (card: Card, fallback = "them") => card.recipient.trim() || fallback;

function Field({ label, hint, children }: { label: string; hint?: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium">{label}{hint && <span className="font-normal text-soft"> {hint}</span>}</label>
      {children(id)}
    </div>
  );
}

function Ideas({ label, ideas, onPick }: { label: string; ideas: string[]; onPick: (idea: string) => void }) {
  return (
    <div className="mt-3">
      <p className="mb-2 text-sm text-soft">{label}</p>
      <div className="flex flex-wrap gap-2">
        {ideas.map((idea) => (
          <button key={idea} type="button" onClick={() => onPick(idea)} className="min-h-10 rounded-md bg-blush/70 px-3 py-2 text-left font-hand text-[15px] leading-tight transition-colors hover:bg-blush">{idea}</button>
        ))}
      </div>
    </div>
  );
}

function NamesStep({ card }: StepProps) {
  return (
    <div className="space-y-6">
      <Field label="Their name">{(id) => <input id={id} className="field" value={card.recipient} maxLength={LIMITS.name} autoComplete="off" placeholder="Nupur" onChange={(e) => edit((c) => ({ ...c, recipient: e.target.value }))} />}</Field>
      <Field label="Your name">{(id) => <input id={id} className="field" value={card.creator} maxLength={LIMITS.name} autoComplete="given-name" placeholder="How they know you" onChange={(e) => edit((c) => ({ ...c, creator: e.target.value }))} />}</Field>
    </div>
  );
}

const ORDER = ["First moment", "Second moment", "Third moment"];

function MomentsStep({ card }: StepProps) {
  const change = (i: number, patch: Partial<Moment>) => edit((c) => ({ ...c, moments: c.moments.map((m, j) => (j === i ? { ...m, ...patch } : m)) }));
  return (
    <ol className="space-y-6">
      {card.moments.map((m, i) => (
        <li key={i} className="rounded-xl border border-line bg-card p-5">
          <h2 className="font-medium">{ORDER[i]}</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-[184px_1fr]">
            <PhotoInput value={m.photo} onChange={(photo) => change(i, { photo })} label={`Photo for the ${ORDER[i].toLowerCase()}`} />
            <div className="space-y-4">
              <Field label="Title">{(id) => <input id={id} className="field" value={m.title} maxLength={LIMITS.title} placeholder="The lake at closing time" onChange={(e) => change(i, { title: e.target.value })} />}</Field>
              <Field label="Caption">{(id) => <textarea id={id} className="field min-h-24 resize-y" value={m.caption} maxLength={LIMITS.caption} placeholder="What made it one of the three?" onChange={(e) => change(i, { caption: e.target.value })} />}</Field>
            </div>
          </div>
          {!m.caption && <Ideas label="Stuck? Tap one and change it" ideas={captionIdeas.slice(i * 2, i * 2 + 2)} onPick={(caption) => change(i, { caption })} />}
        </li>
      ))}
    </ol>
  );
}

function SongStep({ card }: StepProps) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null);
  const full = card.songs.length >= LIMITS.songs;

  async function add(link: string) {
    const id = parseYouTubeId(link);
    if (!id) return setNote({ text: "Paste a link to a YouTube video, like youtu.be/…", bad: true });
    if (card.songs.some((s) => s.videoId === id)) return setNote({ text: "That song is already on the record", bad: true });
    setBusy(true);
    setNote(null);
    try {
      const res = await fetch("/api/song", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: link }) });
      const body: { song?: Song; verified?: boolean; error?: string } = await res.json();
      if (!res.ok || !body.song) return setNote({ text: body.error ?? "That link didn't work. Try again.", bad: true });
      const song = body.song;
      edit((c) => (c.songs.length >= LIMITS.songs || c.songs.some((s) => s.videoId === song.videoId) ? c : { ...c, songs: [...c.songs, song] }));
      setUrl("");
      if (!body.verified) setNote({ text: "Added, but we couldn't check it with YouTube. Name it below and play it in the preview.", bad: false });
    } catch {
      setNote({ text: "You seem to be offline. Try again when you're connected.", bad: true });
    } finally {
      setBusy(false);
    }
  }
  const change = (i: number, patch: Partial<Song>) => edit((c) => ({ ...c, songs: c.songs.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));

  return (
    <div className="space-y-6">
      {!full && (
        <form onSubmit={(e) => { e.preventDefault(); void add(url); }}>
          <Field label="YouTube link">
            {(id) => (
              <div className="flex gap-2">
                <input
                  id={id} className="field min-w-0 flex-1" inputMode="url" autoComplete="off" placeholder="https://youtu.be/…" value={url}
                  onChange={(e) => { setUrl(e.target.value); setNote(null); }}
                  onPaste={(e) => { const text = e.clipboardData.getData("text"); if (parseYouTubeId(text)) { e.preventDefault(); setUrl(text); void add(text); } }}
                />
                <button className="btn-primary shrink-0" disabled={busy || !url.trim()}>{busy ? <LoaderCircle size={18} strokeWidth={1.5} className="animate-spin" aria-label="Checking" /> : "Add"}</button>
              </div>
            )}
          </Field>
        </form>
      )}
      {note && <p role="status" className={`text-[15px] ${note.bad ? "text-cranberry" : "text-soft"}`}>{note.text}</p>}
      {card.songs.length > 0 && (
        <ol className="space-y-3">
          {card.songs.map((s, i) => (
            <li key={s.videoId} className="flex items-center gap-4 rounded-xl border border-line bg-card p-3">
              <span className="size-16 shrink-0 overflow-hidden rounded-md bg-pine"><img src={thumbnail(s.videoId)} alt="" className="size-full scale-[1.36] object-cover" onError={(e) => (e.currentTarget.style.visibility = "hidden")} /></span>
              <span className="min-w-0 flex-1">
                <input aria-label="Song title" className="w-full truncate border-b border-transparent bg-transparent py-1 font-medium transition-colors hover:border-line focus:border-cranberry focus:outline-none" value={s.title} maxLength={200} onChange={(e) => change(i, { title: e.target.value })} />
                <input aria-label="Artist" placeholder="Artist" className="w-full truncate border-b border-transparent bg-transparent py-1 text-soft transition-colors hover:border-line focus:border-cranberry focus:outline-none" value={s.artist} maxLength={200} onChange={(e) => change(i, { artist: e.target.value })} />
              </span>
              <IconButton label={`Remove ${s.title}`} onClick={() => edit((c) => ({ ...c, songs: c.songs.filter((_, j) => j !== i) }))}><Trash2 size={18} strokeWidth={1.5} /></IconButton>
            </li>
          ))}
        </ol>
      )}
      <p className="text-[15px] text-soft">{full ? "Three songs is a full side. Remove one to swap it." : "Add up to three. On YouTube, tap Share and then Copy link."}</p>
    </div>
  );
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled} className="grid size-11 shrink-0 place-items-center rounded-lg text-soft transition-colors hover:bg-blush/60 hover:text-ink disabled:opacity-30">{children}</button>;
}

function LetterStep({ card }: StepProps) {
  // Holds the words a template replaced, so trying one never costs anything.
  const [previous, setPrevious] = useState<string | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const setLetter = (letter: string) => edit((c) => ({ ...c, letter }));
  const gaps = card.letter.match(/\[[^\]\n]{3,}\]/g)?.length ?? 0;

  function nextGap() {
    const el = area.current;
    const at = el?.value.search(/\[[^\]\n]{3,}\]/) ?? -1;
    if (!el || at < 0) return;
    el.focus();
    el.setSelectionRange(at, el.value.indexOf("]", at) + 1);
  }

  return (
    <div>
      <p className="mb-2 font-medium">Start from a letter <span className="font-normal text-soft">or from a blank page</span></p>
      <div className="grid grid-cols-3 gap-2">
        {letters.map((t) => (
          <button key={t.mood} type="button" onClick={() => { if (card.letter.trim()) setPrevious(card.letter); setLetter(t.write(who(card, "you"))); }} className="min-h-16 rounded-lg border border-line bg-card px-3 py-2 text-left transition-colors hover:border-cranberry">
            <span className="block font-medium">{t.mood}</span><span className="block text-[13px] leading-tight text-soft">{t.hint}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 flex min-h-8 flex-wrap items-center gap-x-5 gap-y-1 text-[15px] text-soft">
        {gaps > 0 && <button type="button" onClick={nextGap} className="link min-h-8 text-cranberry">{gaps === 1 ? "Fill in the last [bracket]" : `Fill in ${gaps} [brackets]`}</button>}
        {previous !== null && <button type="button" onClick={() => { setLetter(previous); setPrevious(null); }} className="link min-h-8">Bring back what I had</button>}
      </div>
      <label htmlFor="letter" className="sr-only">Your letter</label>
      <textarea id="letter" ref={area} className="field mt-2 min-h-[380px] resize-y px-5 py-5 font-hand !text-[18px] leading-[1.7]" value={card.letter} maxLength={LIMITS.letter} placeholder={`Dear ${who(card, "you")},`} onChange={(e) => setLetter(e.target.value)} />
      <p className="mt-2 text-sm text-soft">Leave an empty line between paragraphs. {card.creator.trim() ? `It's signed “${card.creator.trim()}” for you.` : "Your name is added at the end."}</p>
    </div>
  );
}

function GalleryStep({ card }: StepProps) {
  const [pending, setPending] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const room = LIMITS.photos - card.photos.length - pending;

  async function add(files: File[]) {
    const chosen = files.slice(0, Math.max(room, 0));
    setError(files.length > chosen.length ? `The gallery holds ${LIMITS.photos}, so we took the first ${chosen.length}.` : null);
    setPending((n) => n + chosen.length);
    // One at a time keeps the picked order and is kinder to a phone connection.
    for (const file of chosen) {
      try {
        const photo = await sendPhoto(file);
        edit((c) => (c.photos.length >= LIMITS.photos ? c : { ...c, photos: [...c.photos, { photo, caption: "" }] }));
      } catch (e) {
        setError(`${file.name}: ${(e as Error).message}`);
      }
      setPending((n) => n - 1);
    }
  }
  const move = (i: number, by: number) => edit((c) => { const photos = [...c.photos]; [photos[i], photos[i + by]] = [photos[i + by], photos[i]]; return { ...c, photos }; });

  return (
    <div>
      <input id="gallery" type="file" multiple accept={ACCEPT} className="peer sr-only" disabled={room <= 0} onChange={(e) => { void add(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
      <label htmlFor="gallery" className={`flex min-h-28 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-ink/30 bg-blush/50 px-4 text-center transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-cranberry ${room > 0 ? "cursor-pointer hover:bg-blush" : "opacity-60"}`}>
        {pending > 0 ? <><LoaderCircle size={22} strokeWidth={1.5} className="animate-spin" /> Uploading, {pending} to go</> : <><ImagePlus size={22} strokeWidth={1.5} /> {room > 0 ? "Choose photos" : "The gallery is full"}</>}
        <span className="text-sm text-soft">{card.photos.length} of {LIMITS.photos}</span>
      </label>
      {error && <p role="alert" className="mt-3 text-[15px] text-cranberry">{error}</p>}
      <ul className="mt-5 space-y-3">
        {card.photos.map((p, i) => (
          <li key={p.photo} className="flex items-center gap-3 rounded-xl border border-line bg-card p-3">
            <img src={photoUrl(p.photo)} alt="" className="size-16 shrink-0 rounded-md object-cover" />
            <input aria-label={`Caption for photo ${i + 1}`} className="min-w-0 flex-1 border-b border-line bg-transparent py-2 focus:border-cranberry focus:outline-none" placeholder="Caption, if you like" value={p.caption} maxLength={LIMITS.photoCaption} onChange={(e) => edit((c) => ({ ...c, photos: c.photos.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)) }))} />
            <span className="flex max-sm:flex-col max-sm:[&>button]:h-8">
              <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={18} strokeWidth={1.5} /></IconButton>
              <IconButton label="Move down" disabled={i === card.photos.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} strokeWidth={1.5} /></IconButton>
            </span>
            <IconButton label="Remove photo" onClick={() => edit((c) => ({ ...c, photos: c.photos.filter((x) => x.photo !== p.photo) }))}><Trash2 size={18} strokeWidth={1.5} /></IconButton>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-[15px] text-soft">No photos to hand? Skip this. You can add them later, even after you&apos;ve sent the link.</p>
    </div>
  );
}

function WishesStep({ card }: StepProps) {
  const change = (i: number, wish: string) => edit((c) => ({ ...c, wishes: c.wishes.map((w, j) => (j === i ? wish : w)) }));
  const empty = card.wishes.findIndex((w) => !w.trim());
  return (
    <div className="space-y-5">
      {card.wishes.map((w, i) => (
        <Field key={i} label={["First wish", "Second wish", "Third wish"][i]}>{(id) => <input id={id} className="field" value={w} maxLength={LIMITS.wish} placeholder={["A place to go", "Something to do more of", "Something you hope for them"][i]} onChange={(e) => change(i, e.target.value)} />}</Field>
      ))}
      {empty >= 0 && <Ideas label="Tap an idea to use it" ideas={wishIdeas.filter((x) => !card.wishes.includes(x))} onPick={(idea) => change(empty, idea)} />}
    </div>
  );
}

export const STEPS = [
  { name: "Names", title: () => "Who is this card for?", intro: () => "Both names go on the record label.", Body: NamesStep },
  { name: "Moments", title: () => "Three moments from this year", intro: (c: Card) => `These become the prints inside ${who(c, "their")}${c.recipient.trim() ? "'s" : ""} first gift.`, Body: MomentsStep },
  { name: "Songs", title: () => "Which songs are yours?", intro: () => "Paste a YouTube link and it gets its own record sleeve.", Body: SongStep },
  { name: "Letter", title: (c: Card) => `Write to ${who(c)}`, intro: () => "It arrives in an envelope, sealed with your initial.", Body: LetterStep },
  { name: "Photos", title: () => "The rest of the year", intro: () => "Up to 12 more photos, shown under your letter.", Body: GalleryStep },
  { name: "Wishes", title: () => "Three wishes for next year", intro: (c: Card) => `They rise up at the very end, after ${who(c)} ${c.recipient.trim() ? "makes" : "make"} a wish.`, Body: WishesStep },
];
