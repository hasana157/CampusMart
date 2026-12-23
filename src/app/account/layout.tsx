import type { Metadata } from "next";
import { AccountNavigation } from "@/components/account/account-navigation";
import { requireRole } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("BUYER");

  return (
    <div className="min-h-screen bg-background">
      <div className="page-shell flex flex-col gap-6 py-6 md:flex-row md:gap-8 md:py-8">
        <AccountNavigation />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
