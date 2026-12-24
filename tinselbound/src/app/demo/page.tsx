import type { Metadata } from "next";
import { CardExperience } from "@/components/card/card-experience";
import { demoCard } from "@/lib/demo";

export const metadata: Metadata = { title: "Sample card" };

export default function DemoPage() {
  return <CardExperience card={demoCard} />;
}
