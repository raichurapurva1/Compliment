import { photoUrl } from "@/lib/card";

export function PolaroidFront({ photo, title, caption, className = "" }: { photo: string; title?: string; caption?: string; className?: string }) {
  return (
    <figure className={`rounded-[3px] bg-[#fffdf9] p-3 pb-5 shadow-paper ${className}`}>
      <div className="aspect-square overflow-hidden bg-blush">
        {photo ? <img src={photoUrl(photo)} alt={title || caption || "A photo from this year"} className="size-full object-cover" /> : null}
      </div>
      {(title || caption) && (
        <figcaption className="px-1 pt-4">
          {title && <p className="font-display text-xl leading-tight text-balance break-words">{title}</p>}
          {caption && <p className="mt-2 font-hand text-[17px] leading-snug text-soft break-words">{caption}</p>}
        </figcaption>
      )}
    </figure>
  );
}
