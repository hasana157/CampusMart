export default async function HelpPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  const route = slug?.length ? slug.join("/") : "index";

  return (
    <main>
      <h1>Help route: {route}</h1>
      <p>TODO: implement help content.</p>
    </main>
  );
}
