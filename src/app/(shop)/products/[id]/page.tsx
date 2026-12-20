export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <main>
      <h1>Product route: {id}</h1>
      <p>TODO: implement product details.</p>
    </main>
  );
}
