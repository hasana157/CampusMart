import { Product, ProductStatus } from "@prisma/client";

const mockProduct: Product = {
  id: "mock-product",
  vendorId: "mock-vendor",
  categoryId: "mock-category",
  title: "Mock product",
  description: "Mock product data for contract development.",
  priceCents: 0,
  stock: 0,
  status: ProductStatus.DRAFT,
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

export async function getProducts(): Promise<Product[]> {
  return [mockProduct];
}

export async function getProductById(id: string): Promise<Product | null> {
  return id === mockProduct.id ? mockProduct : null;
}
