export default async function EditVendorProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <section>
      <h1>Edit vendor product route: {id}</h1>
      <p>TODO: implement product editing.</p>
    </section>
  );
}
