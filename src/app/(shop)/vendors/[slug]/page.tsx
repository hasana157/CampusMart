export default async function VendorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  return (
    <main>
      <h1>Vendor route: {slug}</h1>
      <p>TODO: implement the vendor profile.</p>
    </main>
  );
}
