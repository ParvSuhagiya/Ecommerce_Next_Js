"use client";

import { useState } from "react";
import Button from "./ui/Button";
import Field from "./ui/Field";
import ProductImage from "./ui/ProductImage";

const EMPTY = { name: "", description: "", price: "", category: "", image: "", stock: "", isAvailable: true };

// Add / edit product form, used by sellers and admins.
//   initial        - existing product (when editing)
//   showAvailable  - show the "available for sale" switch (only when editing)
//   onSubmit       - receives the cleaned values, returns a promise
export default function ProductForm({ initial, submitLabel, showAvailable = false, onSubmit }) {
  const [values, setValues] = useState(initial ? { ...EMPTY, ...initial } : EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (field) => (e) => setValues({ ...values, [field]: e.target.value });

  function validate() {
    const found = {};
    if (!values.name.trim()) found.name = "Name is required";
    if (!values.description.trim()) found.description = "Description is required";
    if (!values.category.trim()) found.category = "Category is required";
    if (!/^https?:\/\//.test(values.image.trim())) found.image = "Enter a full image link starting with http";
    if (values.price === "" || Number(values.price) < 0) found.price = "Enter a price of 0 or more";
    if (values.stock === "" || !Number.isInteger(Number(values.stock)) || Number(values.stock) < 0) {
      found.stock = "Enter a whole number of 0 or more";
    }
    return found;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      await onSubmit({
        name: values.name.trim(),
        description: values.description.trim(),
        category: values.category.trim(),
        image: values.image.trim(),
        price: Number(values.price),
        stock: Number(values.stock),
        isAvailable: values.isAvailable,
      });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-8 lg:grid-cols-[1fr_280px]">
      <div className="space-y-5 rounded-xl border border-zinc-200 bg-white p-6">
        {formError && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError}
          </p>
        )}

        <Field label="Product name" value={values.name} onChange={change("name")} error={errors.name} />
        <Field as="textarea" rows={4} label="Description" value={values.description} onChange={change("description")} error={errors.description} />

        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Price (INR)" type="number" min="0" step="0.01" value={values.price} onChange={change("price")} error={errors.price} />
          <Field label="Stock" type="number" min="0" value={values.stock} onChange={change("stock")} error={errors.stock} />
          <Field label="Category" value={values.category} onChange={change("category")} error={errors.category} />
        </div>

        <Field label="Image link" placeholder="https://..." value={values.image} onChange={change("image")} error={errors.image} />

        {showAvailable && (
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={values.isAvailable}
              onChange={(e) => setValues({ ...values, isAvailable: e.target.checked })}
              className="h-4 w-4 accent-brand-600"
            />
            Available for sale
          </label>
        )}

        <Button type="submit" loading={saving}>
          {submitLabel}
        </Button>
      </div>

      {/* Preview */}
      <div>
        <p className="mb-2 text-sm font-medium text-zinc-700">Preview</p>
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
          <ProductImage key={values.image} src={values.image} alt="Product preview" className="aspect-square w-full" />
          <div className="p-4">
            <p className="text-xs uppercase tracking-wide text-zinc-400">{values.category || "Category"}</p>
            <p className="mt-1 font-medium">{values.name || "Product name"}</p>
            <p className="mt-1 font-semibold">{values.price !== "" ? `₹${values.price}` : "₹0"}</p>
          </div>
        </div>
      </div>
    </form>
  );
}
