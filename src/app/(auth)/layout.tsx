export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-10">
      <div className="w-full max-w-md rounded-[14px] bg-card p-5 sm:p-5">
        {children}
      </div>
    </main>
  );
}
