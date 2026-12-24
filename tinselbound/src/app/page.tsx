import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Bough } from "@/components/card/bough";
import { PolaroidFront } from "@/components/card/polaroid";
import { Record } from "@/components/card/record";
import { Seal } from "@/components/card/seal";
import { giftsIn } from "@/lib/card";
import { demoCard } from "@/lib/demo";

const FAQ = [
  ["Does the person I send it to need an app?", "No. They tap the link and it opens in their phone's browser. They don't sign up for anything."],
  ["Who can see my card?", "Anyone you give the link to. The address is long and random, and we ask search engines to leave it out of their results."],
  ["Can I change it after I've sent it?", "Yes. Edit it whenever you like and the same link shows the new version. That includes adding photos you didn't have ready."],
  ["What happens to my photos?", "They're made smaller on your phone, which also removes the location saved inside them, and then stored at a random address that only your card points to."],
  ["Can I use any song?", "Any YouTube video whose owner lets it play on other sites. We check when you paste the link. YouTube may show an ad before it."],
  ["Is it really free?", "Yes. There is nothing to pay and no card details to enter."],
];

export default function Home() {
  return (
    <>
      <div className="on-pine wrap-pine relative overflow-hidden text-paper">
        <div className="ribbon absolute inset-y-0 right-[24%] hidden w-16 translate-x-1/2 lg:block" aria-hidden />
        <header className="relative mx-auto flex h-20 max-w-6xl items-center justify-between px-5 lg:px-8">
          <Link href="/" className="font-display text-2xl">Tinselbound</Link>
          <Link href="/create" className="inline-flex min-h-11 items-center font-medium underline-offset-4 hover:underline">Make a card</Link>
        </header>
        <main className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-8 lg:min-h-[calc(100dvh-80px)] lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:pb-28 lg:pt-0">
          <div>
            <h1 className="max-w-xl font-display text-[2.75rem] leading-[1.04] text-balance sm:text-6xl lg:text-[4.25rem]">A Christmas card they get to unwrap</h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-paper/85">Your photos, your song and a letter from you, tucked into three gifts that open on their phone.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/create" className="btn-cream">Make a card</Link>
              <Link href="/demo" className="btn border border-paper/35 text-paper hover:border-paper/70">Open a sample</Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[460px] lg:translate-x-6" aria-hidden>
            <div className="relative ml-auto w-[86%]"><Record top={demoCard.recipient} bottom={demoCard.creator} className="rounded-full shadow-lift" /></div>
            <PolaroidFront photo="/demo/lake.svg" caption="We got forty more minutes" className="absolute -bottom-10 left-0 w-[46%] -rotate-6 text-ink" />
            <Seal initial="R" className="absolute -bottom-6 right-[6%] w-[23%] drop-shadow-[0_6px_8px_rgb(10_20_16/0.45)]" />
          </div>
        </main>
      </div>

      <section className="mx-auto max-w-6xl px-5 py-24 lg:px-8 lg:py-32">
        <h2 className="max-w-lg font-display text-4xl leading-[1.1] text-balance sm:text-5xl">You fill it, we wrap it, they open it</h2>
        <ol className="mt-14 grid gap-12 md:grid-cols-3 md:gap-10">
          {[
            ["Fill it", "Add three moments from the year, a song, a letter and a few wishes. It saves as you go, so you can stop and come back."],
            ["See it first", "Open the whole card yourself, exactly the way they will, and change anything that isn't right."],
            ["Send the link", "Drop it into WhatsApp or anywhere else you talk. It has no end date, so they can open it again next year."],
          ].map(([title, text], i) => (
            <li key={title} className="border-t-4 border-cranberry pt-5">
              <h3 className="font-display text-2xl">{i + 1}. {title}</h3>
              <p className="mt-3 text-lg leading-relaxed text-soft">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-line bg-blush/45 pb-24 pt-10 lg:pb-28">
        <div className="mx-auto max-w-6xl px-5 text-center lg:px-8">
          <Bough card={demoCard} gifts={giftsIn(demoCard)} opened={giftsIn(demoCard)} />
          <h2 className="mx-auto mt-10 max-w-2xl font-display text-4xl leading-[1.1] text-balance sm:text-5xl">Every gift they open hangs something on the branch</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-soft">A photo, a tiny record, the wax seal from your letter. When all three are up, there&apos;s a heart to hold and a wish to make.</p>
          <Link href="/demo" className="btn-primary mt-9">Open Rohan&apos;s card to Asha</Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-16 px-5 py-24 lg:grid-cols-[1fr_1.4fr] lg:gap-20 lg:px-8 lg:py-32">
        <div>
          <h2 className="font-display text-4xl leading-[1.1] sm:text-5xl">It&apos;s free</h2>
          <p className="mt-5 max-w-sm text-lg leading-relaxed text-soft">Everything is included: three moments, up to three songs, twelve more photos, the letter, the wishes and a link that lasts.</p>
          <Link href="/create" className="btn-primary mt-8">Make a card</Link>
        </div>
        <div>
          <h2 className="font-display text-3xl">Questions</h2>
          <div className="mt-5 divide-y divide-line border-y border-line">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group">
                <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 text-lg font-medium [&::-webkit-details-marker]:hidden">{q}<ChevronDown size={18} strokeWidth={1.5} className="shrink-0 text-soft transition-transform duration-150 group-open:rotate-180" /></summary>
                <p className="max-w-prose pb-5 leading-relaxed text-soft">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="on-pine wrap-pine relative overflow-hidden text-paper">
        <div className="ribbon absolute left-1/2 top-1/2 h-[100vw] w-12 -translate-x-1/2 -translate-y-1/2 rotate-90" aria-hidden />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center px-5 py-24 text-center">
          <div className="rounded-xl bg-card px-8 py-10 text-ink shadow-lift sm:px-14">
            <h2 className="font-display text-3xl text-balance sm:text-4xl">Who&apos;s yours for?</h2>
            <Link href="/create" className="btn-primary mt-6">Make a card</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
