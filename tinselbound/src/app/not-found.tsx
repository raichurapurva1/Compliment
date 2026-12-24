import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <h1 className="font-display text-4xl text-balance">There&apos;s no card at this address</h1>
      <p className="mt-4 text-soft">Check that the whole link was copied. If the card is still being made, its link starts working once it&apos;s finished.</p>
      <Link href="/" className="btn-quiet mt-8">Go to Tinselbound</Link>
    </main>
  );
}
