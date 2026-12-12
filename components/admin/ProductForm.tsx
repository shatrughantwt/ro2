"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveProduct, type ProductFormState } from "@/lib/actions/products";
import type { Product } from "@/lib/types";
import { CardSelect } from "@/components/ui/CardSelect";

export function ProductForm({ product }: { product?: Product }) {
  const [state, formAction, pending] = useActionState(saveProduct, {} satisfies ProductFormState);
  return (
    <form className="formgrid" action={formAction}>
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <label className="l full">Product name<input className="field" name="name" defaultValue={product?.name ?? ""} required /></label>
      <label className="l">Category<input className="field" name="category" defaultValue={product?.category ?? ""} placeholder="Tops, Bottoms..." required /></label>
      <label className="l">Garment type<input className="field" name="garment" defaultValue={product?.garment ?? "tee"} placeholder="tee, hoodie..." required /></label>
      <CardSelect label="Audience" name="audience" defaultValue={product?.audience ?? "Unisex"} options={[{ value: "Men", label: "Men" }, { value: "Women", label: "Women" }, { value: "Unisex", label: "Unisex" }]} />
      <label className="l">Color<input className="field" name="color" defaultValue={product?.color ?? "#22202a"} required /></label>
      <label className="l">Price (₹)<input className="field" type="number" min="1" step="1" name="price" defaultValue={product?.price ?? ""} required /></label>
      <label className="l">Compare-at price (₹)<input className="field" type="number" min="1" step="1" name="compare_at" defaultValue={product?.compareAt || ""} /></label>
      <label className="l full">Sizes <small>Comma separated, for example S, M, L, XL</small><input className="field" name="sizes" defaultValue={product?.sizes.join(", ") ?? ""} /></label>
      <label className="l">Display order<input className="field" type="number" step="1" name="sort_order" defaultValue={product?.sortOrder ?? 0} /></label>
      <label className="l">Visibility<span style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 400 }}><input type="checkbox" name="active" defaultChecked={product?.active ?? true} />Visible in store</span></label>
      {state.error ? <p className="err full" role="alert">{state.error}</p> : null}
      <div className="full" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button className="btn" type="submit" disabled={pending}>{pending ? "Saving..." : product ? "Save changes" : "Add product"}</button>
        <Link className="btn ghost" href="/store/admin/products">Cancel</Link>
      </div>
    </form>
  );
}
