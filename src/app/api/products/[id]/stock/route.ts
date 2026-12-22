import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ProductStatus } from "@prisma/client";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const row = await prisma.product.findFirst({ where: { id, status: ProductStatus.PUBLISHED }, select: { stock: true } });
  if (!row) return NextResponse.json({ error: "Product not found" }, { status: 404, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ stock: row.stock }, { headers: { "Cache-Control": "no-store" } });
}
