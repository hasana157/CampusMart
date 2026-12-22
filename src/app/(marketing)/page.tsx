import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/shop/product-card";
import { getProducts } from "@/lib/queries/products";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;
export const metadata = pageMetadata(
  "CampusMart | Campus marketplace",
  "Buy and sell useful items in your campus community.",
  "/",
);

const heroPhotos = [
  { src: "/products/books.jpg", alt: "Books for campus" },
  { src: "/products/electronics.jpg", alt: "Electronics for campus" },
  { src: "/products/clothes.jpg", alt: "Clothing for campus" },
];

export default async function HomePage() {
  const { items } = await getProducts({ limit: 8 });

  return (
    <main className="w-full space-y-12 pb-12">
      <section className="w-full overflow-hidden bg-gradient-to-br from-[#6307f8] via-[#3b087d] to-[#15002c] text-white">
        <div className="page-shell grid min-h-[600px] items-center gap-10 py-12 md:grid-cols-[1.05fr_0.95fr] md:py-16">
          <div className="max-w-2xl">
            <p className="text-sm font-medium tracking-wide text-white/75">Your campus marketplace</p>
            <h1 className="mt-5 text-5xl font-normal leading-[0.98] tracking-[-0.06em] sm:text-6xl md:text-[5.5rem]">
              Find what you need. Sell what you make.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/80">
              Shop listings from approved vendors in your campus community.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                className="inline-flex min-h-12 items-center rounded-lg bg-white px-5 py-3 font-medium text-[#15002c] hover:bg-white/90"
                href="/products"
              >
                Browse products
              </Link>
              <Link
                className="inline-flex min-h-12 items-center rounded-lg border border-white/60 px-5 py-3 font-medium text-white hover:bg-white/10"
                href="/register"
              >
                Sign up
              </Link>
            </div>
          </div>

          <div
            aria-label="Featured campus products"
            className="relative mx-auto h-[310px] w-full max-w-[500px] sm:h-[390px] md:mr-[-20px] md:h-[450px]"
          >
            {heroPhotos.map((photo, index) => (
              <div
                key={photo.src}
                className={[
                  "absolute overflow-hidden rounded-[24px] border-4 border-white/80 bg-white/10",
                  "shadow-none",
                  index === 0
                    ? "left-[2%] top-[15%] h-[62%] w-[43%] -rotate-6"
                    : index === 1
                      ? "left-[31%] top-[4%] z-10 h-[66%] w-[45%] rotate-3"
                      : "bottom-[1%] right-[2%] h-[62%] w-[43%] -rotate-3",
                ].join(" ")}
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  loading="eager"
                  fetchPriority={index === 1 ? "high" : "auto"}
                  sizes="(max-width: 768px) 45vw, 220px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-shell space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Fresh finds</p>
            <h2 className="font-heading text-3xl font-medium">Recently listed</h2>
          </div>
          <Link href="/products" className="text-sm font-medium text-foreground underline-offset-4 hover:underline">
            See all products
          </Link>
        </div>
        {items.length ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4">
            {items.map((product, index) => (
              <ProductCard key={product.id} product={product} isAboveFold={index === 0} />
            ))}
          </div>
        ) : (
          <p>New listings are coming soon.</p>
        )}
        <Link href="/help" className="inline-block text-sm font-medium underline-offset-4 hover:underline">
          How CampusMart works
        </Link>
      </section>
    </main>
  );
}
