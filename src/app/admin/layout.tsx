export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex">
      <aside>TODO: admin sidebar</aside>
      <main>{children}</main>
    </div>
  );
}
