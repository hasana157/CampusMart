import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { safeRedirect } from "@/lib/auth/safe-redirect";

export default async function LoginPage({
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
        <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
        <p className="text-sm text-muted-foreground">Sign in to continue to your campus marketplace.</p>
      </header>
      <LoginForm nextPath={safeRedirect(requestedDestination, null) ?? ""} />
    </section>
  );
}
