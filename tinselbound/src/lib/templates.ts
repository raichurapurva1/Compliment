export const captionIdeas = [
  "I still laugh about this one",
  "You planned it. I just turned up",
  "Best day of the year, no contest",
  "Proof that we can be on time",
  "I'd do this day again tomorrow",
  "Nobody else would have said yes to this",
];

export const wishIdeas = [
  "One trip with no plan at all",
  "More slow Sunday mornings",
  "That dinner we keep postponing",
  "A year of good news for you",
  "Learn something new together",
  "More photos where we both look normal",
];

export type Mood = "Sweet" | "Funny" | "Warm";

export const letters: { mood: Mood; hint: string; write: (to: string) => string }[] = [
  {
    mood: "Sweet",
    hint: "Soft and sincere",
    write: (to) => `Dear ${to},

I tried to pick a favourite day from this year and couldn't. What I kept remembering were the small things: [a small thing you do together].

You made this year gentler than it had any right to be. When [something hard that happened], you were there, and I haven't said thank you properly. So, thank you.

I hope next year brings you everything you've been quietly hoping for. I'd like to be around to see it.

Merry Christmas.`,
  },
  {
    mood: "Funny",
    hint: "Teasing, with love",
    write: (to) => `Dear ${to},

Congratulations on surviving another full year of me. The judges were impressed, especially during [a ridiculous thing that happened].

For the record, I was right about [something you still argue about]. I'm putting it in writing so it's official.

You're my favourite person to complain with, eat with and do absolutely nothing with. Please renew for another year. The terms are the same and there are no refunds.

Merry Christmas.`,
  },
  {
    mood: "Warm",
    hint: "Like a long hug",
    write: (to) => `Dear ${to},

It's the end of the year, and I'm thinking about how much of the good in it had you in it.

I'm proud of you for [something they did this year]. I don't think you know how much I noticed.

Wherever next year takes us, I hope there's plenty of [something you both love], and that we keep finding time for each other.

Merry Christmas.`,
  },
];
