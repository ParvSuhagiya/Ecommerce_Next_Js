"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { getCategories, isInStock, paginate } from "@/lib/products";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import useLoad from "@/hooks/useLoad";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/Dialog";
import Field from "@/components/ui/Field";
import Icon from "@/components/ui/Icons";
import Pagination from "@/components/ui/Pagination";
import ProductImage from "@/components/ui/ProductImage";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState, ErrorMessage, Loading, PageHeader } from "@/components/ui/States";

export default function AdminProductsPage() {
  const { token } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useLoad(api.getAdminProducts);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null); // product waiting for confirmation
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    try {
      await api.deleteAdminProduct(token, toDelete._id);
      toast.success("Product deleted");
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const products = data.products;
  const text = search.trim().toLowerCase();
  const filtered = products.filter(
    (p) => (!category || p.category === category) && (!text || p.name.toLowerCase().includes(text)),
  );
  const result = paginate(filtered, page, 10);

  return (
    <div>
      <PageHeader title="Products" text={`${products.length} products in the store`} />

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search products..."
          aria-label="Search products"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-600 sm:w-72"
        />
        <Field
          as="select"
          aria-label="Filter by category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All categories</option>
          {getCategories(products).map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </Field>
      </div>

      {result.items.length === 0 ? (
        <EmptyState title="No products found" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-100 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Seller</th>
                <th className="px-5 py-3 font-medium">Price</th>
                <th className="px-5 py-3 font-medium">Stock</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {result.items.map((p) => (
                <tr key={p._id} className="hover:bg-zinc-50">
                  <td className="px-5 py-3">
                    <Link href={`/products/${p._id}`} className="flex items-center gap-3 font-medium hover:text-brand-600">
                      <ProductImage src={p.image} alt={p.name} className="h-10 w-10 shrink-0 rounded-lg" />
                      <span className="line-clamp-1">{p.name}</span>
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-zinc-600">{p.category}</td>
                  <td className="px-5 py-3 text-zinc-600">{p.seller?.username || "-"}</td>
                  <td className="whitespace-nowrap px-5 py-3">{formatPrice(p.price)}</td>
                  <td className="px-5 py-3">{p.stock}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={isInStock(p) ? "paid" : "failed"} label={isInStock(p) ? "Active" : "Unavailable"} />
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <Button href={`/admin/products/${p._id}/edit`} variant="ghost" size="sm" aria-label={`Edit ${p.name}`}>
                        <Icon name="edit" className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setToDelete(p)} aria-label={`Delete ${p.name}`} className="text-red-600 hover:bg-red-50">
                        <Icon name="trash" className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={result.page} totalPages={result.totalPages} onChange={setPage} />

      <ConfirmDialog
        open={!!toDelete}
        danger
        loading={deleting}
        title="Delete this product?"
        message={`"${toDelete?.name}" will be removed from the store for good.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
