export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex">
      <aside>TODO: account sidebar</aside>
      <main>{children}</main>
    </div>
  );
}
