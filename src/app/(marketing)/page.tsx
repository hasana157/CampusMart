import Image from "next/image";

export default function HomePage() {
  return (
    <main>
      <Image src="/next.svg" alt="" width={100} height={20} priority />
      <h1>Home route</h1>
      <p>TODO: implement the marketing home page.</p>
    </main>
  );
}
