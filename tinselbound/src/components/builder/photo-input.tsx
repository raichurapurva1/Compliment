"use client";

import { ImagePlus, LoaderCircle, RefreshCw } from "lucide-react";
import { useId, useState } from "react";
import { photoUrl } from "@/lib/card";
import { compressPhoto } from "@/lib/compress";
import { uploadPhoto } from "@/lib/draft";

export const ACCEPT = "image/*";

export async function sendPhoto(file: File) {
  return uploadPhoto(await compressPhoto(file));
}

export function PhotoInput({ value, onChange, label }: { value: string; onChange: (path: string) => void; label: string }) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onChange(await sendPhoto(file));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <input id={id} type="file" accept={ACCEPT} className="peer sr-only" disabled={busy} aria-label={label} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
      <label htmlFor={id} className={`relative grid aspect-square w-full cursor-pointer place-items-center overflow-hidden rounded-[3px] border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cranberry ${value ? "border-transparent bg-blush" : "border-dashed border-ink/30 bg-blush/50 hover:bg-blush"}`}>
        {value && <img src={photoUrl(value)} alt="" className="absolute inset-0 size-full object-cover" />}
        {busy ? (
          <span className="relative flex items-center gap-2 rounded-md bg-card px-3 py-2 text-sm"><LoaderCircle size={16} strokeWidth={1.5} className="animate-spin" /> Uploading</span>
        ) : value ? (
          <span className="absolute bottom-2 right-2 flex items-center gap-2 rounded-md bg-card px-3 py-2 text-sm"><RefreshCw size={16} strokeWidth={1.5} /> Change</span>
        ) : (
          <span className="flex flex-col items-center gap-2 text-[15px] text-soft"><ImagePlus size={22} strokeWidth={1.5} /> Add a photo</span>
        )}
      </label>
      {error && <p role="alert" className="mt-2 text-sm text-cranberry">{error}</p>}
    </div>
  );
}
