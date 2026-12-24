import type { Metadata } from "next";
import { Builder } from "@/components/builder/builder";

export const metadata: Metadata = { title: "Make a card", robots: { index: false } };

export default function Page() {
  return <Builder />;
}
