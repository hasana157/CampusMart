import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";
import { safeRedirect } from "@/lib/auth/safe-redirect";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const requestedDestination = Array.isArray(params.next) ? params.next[0] : params.next;

  return (
    <section className="space-y-6">
      <header className="space-y-2 text-center">
        <Link href="/" className="text-sm font-semibold text-foreground hover:underline">
          CampusMart
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">Join CampusMart</h1>
        <p className="text-sm text-muted-foreground">Create an account to buy or sell on your campus.</p>
      </header>
      <RegisterForm nextPath={safeRedirect(requestedDestination, null) ?? ""} />
    </section>
  );
}
