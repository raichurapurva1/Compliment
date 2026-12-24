import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { CardExperience } from "@/components/card/card-experience";
import { getStore } from "@/lib/store";

type Props = { params: Promise<{ token: string }> };
const load = cache(async (token: string) => (/^[\w-]{22}$/.test(token) ? getStore().getLive(token) : null));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const card = await load((await params).token);
  const title = card ? `A Christmas card for ${card.recipient}` : "Card not found";
  return {
    title: { absolute: title },
    description: "Tap to open it.",
    robots: { index: false, follow: false },
    openGraph: { title, description: "Tap to open it." },
  };
}

export default async function RecipientPage({ params }: Props) {
  const { token } = await params;
  const card = await load(token);
  if (!card) notFound();
  return <CardExperience card={card} id={token} />;
}
