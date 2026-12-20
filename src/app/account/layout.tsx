import { AccountMenu } from "@/components/auth/account-menu";
import { requireSession } from "@/lib/auth/session";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  await requireSession();
  return (
    <div className="min-h-screen">
      <header className="flex justify-end border-b px-4 py-3">
        <AccountMenu />
      </header>
      <div className="flex">
        <aside>TODO: account sidebar</aside>
        <main>{children}</main>
      </div>
    </div>
  );
}
