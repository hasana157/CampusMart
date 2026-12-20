export const products = "products";
export const categories = "categories";

export function product(id: string): string {
  return `product:${id}`;
}

export function vendor(slug: string): string {
  return `vendor:${slug}`;
}
