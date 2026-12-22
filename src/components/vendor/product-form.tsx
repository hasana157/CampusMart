"use client";

import { useActionState } from "react";
import { saveVendorProduct } from "@/lib/actions/vendor-products";

type Initial = { title?: string; description?: string; priceCents?: number; stock?: number; categoryId?: string; status?: string; imageUrls?: string };
export function ProductForm({ categories, initial, id }: { categories: { id: string; name: string }[]; initial?: Initial; id?: string }) {
  const action = async (_state: { error: string }, formData: FormData) => {
    const result = await saveVendorProduct(formData, id);
    return { error: result.error ?? "" };
  };
  const [state, formAction, pending] = useActionState(action, { error: "" });
  return <form action={formAction} className="grid gap-4">
    <label>Title<input required minLength={3} maxLength={120} name="title" defaultValue={initial?.title} className="mt-1 block w-full rounded border p-2"/></label>
    <label>Description<textarea required minLength={10} maxLength={5000} name="description" defaultValue={initial?.description} className="mt-1 block w-full rounded border p-2"/></label>
    <label>Price in cents<input required type="number" min="1" name="priceCents" defaultValue={initial?.priceCents} className="mt-1 block w-full rounded border p-2"/></label>
    <label>Stock<input required type="number" min="0" name="stock" defaultValue={initial?.stock} className="mt-1 block w-full rounded border p-2"/></label>
    <label>Category<select required name="categoryId" defaultValue={initial?.categoryId ?? ""} className="mt-1 block w-full rounded border p-2"><option value="">Choose</option>{categories.map((c)=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
    <label>Status<select name="status" defaultValue={initial?.status ?? "DRAFT"} className="mt-1 block w-full rounded border p-2"><option>DRAFT</option><option>PUBLISHED</option></select></label>
    <label>Image URLs, one per line<textarea name="imageUrls" defaultValue={initial?.imageUrls} className="mt-1 block w-full rounded border p-2"/></label>
    {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
    <button disabled={pending} className="rounded bg-primary px-4 py-2 text-primary-foreground">{pending ? "Saving…" : "Save product"}</button>
  </form>;
}
