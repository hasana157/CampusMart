export default async function OrderPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;

  return (
    <section>
      <h1>Order route: {orderId}</h1>
      <p>TODO: implement order details.</p>
    </section>
  );
}
