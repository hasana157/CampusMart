import Image from "next/image";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="page-shell flex min-h-[calc(100vh-6rem)] items-center py-8">
      <div className="grid w-full overflow-hidden rounded-[10px] border border-border bg-white md:grid-cols-2">
        <div className="mx-auto w-full max-w-md p-6 sm:p-10">{children}</div>
        <div className="relative hidden min-h-[560px] bg-[#f7f7fb] md:block"><Image src="/products/books.jpg" alt="Books available in the campus marketplace" fill priority loading="eager" sizes="50vw" className="object-cover" /></div>
      </div>
    </main>
  );
}
