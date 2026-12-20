export default async function CategoryPage({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;

  return (
    <main>
      <h1>Category route: {path.join("/")}</h1>
      <p>TODO: implement category browsing.</p>
    </main>
  );
}
