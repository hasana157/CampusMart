export default function VendorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex">
      <aside>TODO: vendor sidebar</aside>
      <main>{children}</main>
    </div>
  );
}
