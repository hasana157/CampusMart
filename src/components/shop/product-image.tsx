"use client";

import Image from "next/image";
import { useState } from "react";

const categoryImageSlugs: Record<string, string> = {
  clothing: "clothes",
  stationery: "stationary",
};

function isPlaceholder(url?: string): boolean {
  return !url || url.includes("product-placeholder.svg");
}

export function ProductImage({
  imageUrl,
  categoryPath,
  alt,
  sizes,
  isAboveFold = false,
}: {
  imageUrl?: string;
  categoryPath: string;
  alt: string;
  sizes: string;
  isAboveFold?: boolean;
}) {
  const topLevelSlug = categoryPath.split("/")[0] ?? "";
  const categoryImage = `/products/${categoryImageSlugs[topLevelSlug] ?? topLevelSlug}.jpg`;
  const titlePhoto = `/products/${alt.replace(/\s*#\d+\s*$/, "").toLowerCase().match(/[a-z0-9]+/g)?.join("-") ?? ""}.jpg`;
  const [src, setSrc] = useState(() => (
    isPlaceholder(imageUrl) ? titlePhoto : imageUrl ?? titlePhoto
  ));

  return (
    <Image
      fill
      sizes={sizes}
      src={src}
      alt={alt}
      className="object-cover"
      loading={isAboveFold ? "eager" : "lazy"}
      fetchPriority={isAboveFold ? "high" : "auto"}
      onError={() => {
        if (src === titlePhoto) {
          setSrc(categoryImage);
        } else if (src === categoryImage || isPlaceholder(src)) {
          setSrc("/product-placeholder.svg");
        } else {
          setSrc(categoryImage);
        }
      }}
    />
  );
}
