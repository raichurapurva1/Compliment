import type { Metadata } from "next";
import { Preview } from "@/components/builder/preview";

export const metadata: Metadata = { title: "Preview", robots: { index: false } };

export default function Page() {
  return <Preview />;
}
