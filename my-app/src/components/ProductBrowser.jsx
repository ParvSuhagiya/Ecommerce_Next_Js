"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { applyFilters, getCategories, paginate } from "@/lib/products";
import useLoad from "@/hooks/useLoad";
import ProductCard from "./ProductCard";
import Button from "./ui/Button";
import Field from "./ui/Field";
import Icon from "./ui/Icons";
import Pagination from "./ui/Pagination";
import { EmptyState, ErrorMessage, Loading, PageHeader } from "./ui/States";

// Product grid with search, sort, category + price filters and pagination.
// The filters are kept in the URL (?q=shoes&sort=price-asc) so links can be shared.
// Pass `fixedCategory` to lock it to one category (used by the category pages).
export default function ProductBrowser({ fixedCategory }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data, loading, error, reload } = useLoad(api.getProducts);

  // Read filters from the URL
  const q = searchParams.get("q") || "";
  const sort = searchParams.get("sort") || "newest";
  const category = fixedCategory ?? (searchParams.get("category") || "");
  const min = searchParams.get("min") || "";
  const max = searchParams.get("max") || "";
  const page = Number(searchParams.get("page")) || 1;

  // Text boxes keep their own value until the user submits
  const [search, setSearch] = useState(q);
  const [minInput, setMinInput] = useState(min);
  const [maxInput, setMaxInput] = useState(max);

  // Update some filters in the URL. Changing a filter goes back to page 1.
  function setParams(changes) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    if (!("page" in changes)) params.delete("page");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  if (loading) return <Loading text="Loading products..." />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const allProducts = data.products;
  const categories = getCategories(allProducts);
  const filtered = applyFilters(allProducts, { q, category, min, max, sort });
  const result = paginate(filtered, page);

  return (
    <div>
      <PageHeader
        title={fixedCategory || "All products"}
        text={`${filtered.length} ${filtered.length === 1 ? "product" : "products"}`}
      />

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        {/* ---------- Sidebar filters ---------- */}
        <aside className="space-y-6">
          {!fixedCategory && (
            <div>
              <h2 className="mb-2 text-sm font-semibold">Category</h2>
              <ul className="space-y-0.5 text-sm">
                <li>
                  <button
                    onClick={() => setParams({ category: "" })}
                    className={`w-full rounded-lg px-3 py-2 text-left ${!category ? "bg-brand-50 font-medium text-brand-700" : "text-zinc-600 hover:bg-zinc-100"}`}
                  >
                    All ({allProducts.length})
                  </button>
                </li>
                {categories.map((c) => (
                  <li key={c.name}>
                    <button
                      onClick={() => setParams({ category: c.name })}
                      className={`w-full rounded-lg px-3 py-2 text-left ${category.toLowerCase() === c.name.toLowerCase() ? "bg-brand-50 font-medium text-brand-700" : "text-zinc-600 hover:bg-zinc-100"}`}
                    >
                      {c.name} ({c.count})
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {fixedCategory && (
            <Link href="/categories" className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900">
              <Icon name="back" className="h-4 w-4" /> All categories
            </Link>
          )}

          <div>
            <h2 className="mb-2 text-sm font-semibold">Price</h2>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                placeholder="Min"
                aria-label="Minimum price"
                value={minInput}
                onChange={(e) => setMinInput(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-600"
              />
              <span className="text-zinc-400">-</span>
              <input
                type="number"
                min="0"
                placeholder="Max"
                aria-label="Maximum price"
                value={maxInput}
                onChange={(e) => setMaxInput(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-600"
              />
            </div>
            <Button variant="secondary" size="sm" className="mt-2 w-full" onClick={() => setParams({ min: minInput, max: maxInput })}>
              Apply
            </Button>
          </div>
        </aside>

        {/* ---------- Products ---------- */}
        <div>
          <div className="mb-6 flex flex-wrap gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setParams({ q: search.trim() });
              }}
              className="relative min-w-52 flex-1"
            >
              <Icon name="search" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                placeholder="Search products..."
                aria-label="Search products"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
              />
            </form>
            <Field as="select" aria-label="Sort products" value={sort} onChange={(e) => setParams({ sort: e.target.value })}>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </Field>
          </div>

          {result.items.length === 0 ? (
            <EmptyState
              icon="search"
              title="No products found"
              text="Try a different search or clear your filters."
              action={
                <Button variant="secondary" onClick={() => router.replace(pathname)}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {result.items.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}

          <Pagination page={result.page} totalPages={result.totalPages} onChange={(p) => setParams({ page: String(p) })} />
        </div>
      </div>
    </div>
  );
}
