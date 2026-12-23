import Link from "next/link";

export default function AccountNotFound() {
  return (
    <section className="space-y-3 rounded-xl border bg-background p-8">
      <h1 className="text-2xl font-bold">We couldn’t find that account page</h1>
      <p className="text-muted-foreground">The order may not exist or may not belong to your account.</p>
      <Link href="/account" className="inline-block font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        Return to your account
      </Link>
    </section>
  );
}
