import type { Card } from "@/lib/card";

export const demoCard: Card = {
  recipient: "Asha",
  creator: "Rohan",
  songs: [{ videoId: "yXQViqx6GMY", title: "All I Want for Christmas Is You", artist: "Mariah Carey" }],
  letter: `Dear Asha,

I tried to pick a favourite day from this year and couldn't. What I kept remembering were the small things: you narrating the washing up like a cricket match, and the way you save me the corner piece.

When the move went wrong in April you sat on the last box, ate cold noodles and said it was basically camping. I haven't said thank you properly for that. So, thank you.

I hope next year is kind to you. I'd like to be around to see it.

Merry Christmas.`,
  wishes: ["One trip with no plan at all", "More slow Sunday pancakes", "That dinner we keep postponing"],
  moments: [
    { photo: "/demo/lake.svg", title: "The lake at closing time", caption: "They were locking the gate. You wanted five more minutes. We got forty." },
    { photo: "/demo/pancakes.svg", title: "Pancake Sunday", caption: "The first one stuck, the second one burned, the third one was perfect." },
    { photo: "/demo/train.svg", title: "The slow train home", caption: "Four hours late and I didn't mind any of them." },
  ],
  photos: [
    { photo: "/demo/street.svg", caption: "First snow" },
    { photo: "/demo/market.svg", caption: "You bought all the lanterns" },
    { photo: "/demo/window.svg", caption: "The new place" },
    { photo: "/demo/hills.svg", caption: "Worth the climb" },
  ],
};
