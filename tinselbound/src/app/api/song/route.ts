import { fail } from "@/lib/api";
import type { Song } from "@/lib/card";
import { parseYouTubeId } from "@/lib/youtube";

/** Checks a YouTube link and looks up its title. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const videoId = parseYouTubeId(typeof body?.url === "string" ? body.url.slice(0, 500) : "");
  if (!videoId) return fail(400, "That doesn't look like a YouTube video link");

  const lookup = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}`;
  let song: Song = { videoId, title: "Our song", artist: "" };
  let verified = false;
  try {
    const res = await fetch(lookup, { signal: AbortSignal.timeout(5000) });
    if (res.status === 401 || res.status === 403)
      return fail(422, "The owner of that video doesn't allow it to play on other sites. Try another upload of the song.");
    if (res.status === 400 || res.status === 404) return fail(422, "YouTube can't find that video. It may be private or removed.");
    if (res.ok) {
      const info = await res.json();
      song = { videoId, title: String(info.title ?? "Our song").slice(0, 200), artist: String(info.author_name ?? "").slice(0, 200) };
      verified = true;
    }
  } catch {
    // YouTube is unreachable. The link has the right shape, so keep it and say it is unchecked.
  }
  return Response.json({ song, verified });
}
