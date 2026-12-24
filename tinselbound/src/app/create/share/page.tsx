import type { Metadata } from "next";
import { Share } from "@/components/builder/share";

export const metadata: Metadata = { title: "Share your card", robots: { index: false } };

export default function Page() {
  return <Share />;
}
