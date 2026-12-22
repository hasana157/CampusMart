import { NextRequest, NextResponse } from "next/server";
import { ProductStatus } from "@prisma/client";
import { getProducts } from "@/lib/queries/products";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const limitRaw = params.get("limit");
  const limit = limitRaw === null ? 12 : Number(limitRaw);
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) return NextResponse.json({ error: "limit must be an integer from 1 to 50" }, { status: 400 });
  const cursor = params.get("cursor") ?? undefined;
  const search = params.get("search") ?? undefined;
  const categoryPath = params.get("categoryPath") ?? undefined;
  const vendorSlug = params.get("vendorSlug") ?? undefined;
  const result = await getProducts({ cursor, limit, search, categoryPath, vendorSlug, status: ProductStatus.PUBLISHED });
  return NextResponse.json(result, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
