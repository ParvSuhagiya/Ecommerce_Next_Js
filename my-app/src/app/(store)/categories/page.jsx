"use client";

import Link from "next/link";
import { api } from "@/lib/api";
import { getCategories } from "@/lib/products";
import useLoad from "@/hooks/useLoad";
import RequireRole from "@/components/RequireRole";
import ProductImage from "@/components/ui/ProductImage";
import { EmptyState, ErrorMessage, Loading, PageHeader } from "@/components/ui/States";

export default function CategoriesPage() {
  return (
    <RequireRole>
      <Categories />
    </RequireRole>
  );
}

function Categories() {
  const { data, loading, error, reload } = useLoad(api.getProducts);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const categories = getCategories(data.products);

  return (
    <div>
      <PageHeader title="Categories" text="Pick a category to see its products." />

      {categories.length === 0 ? (
        <EmptyState title="No categories yet" text="Categories appear when sellers add products." />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.name}
              href={`/categories/${encodeURIComponent(c.name)}`}
              className="group overflow-hidden rounded-xl border border-zinc-200 bg-white transition-shadow hover:shadow-md"
            >
              <ProductImage src={c.image} alt={c.name} className="aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-105" />
              <div className="p-4">
                <p className="font-medium">{c.name}</p>
                <p className="text-sm text-zinc-500">
                  {c.count} {c.count === 1 ? "product" : "products"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
