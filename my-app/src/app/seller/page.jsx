"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { LOW_STOCK_LIMIT, isInStock } from "@/lib/products";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import useLoad from "@/hooks/useLoad";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/Dialog";
import Icon from "@/components/ui/Icons";
import ProductImage from "@/components/ui/ProductImage";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState, ErrorMessage, Loading, PageHeader, StatCard } from "@/components/ui/States";

export default function SellerProductsPage() {
  const { user, token } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useLoad(api.getProducts);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    try {
      await api.deleteProduct(token, toDelete._id);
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

  // The backend returns every product, so keep only this seller's own.
  const products = data.products.filter((p) => p.seller === user.id);

  return (
    <div>
      <PageHeader
        title="My products"
        text="Products you are selling."
        action={
          <Button href="/seller/products/new">
            <Icon name="plus" className="h-4 w-4" /> Add product
          </Button>
        }
      />

      <div className="mb-6 grid grid-cols-3 gap-4">
        <StatCard label="Products" value={products.length} />
        <StatCard label="Low stock" value={products.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK_LIMIT).length} tone="warning" />
        <StatCard label="Out of stock" value={products.filter((p) => p.stock === 0).length} tone="danger" />
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon="bag"
          title="You have no products yet"
          text="Add your first product and it will appear in the store."
          action={<Button href="/seller/products/new">Add product</Button>}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-100 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Price</th>
                <th className="px-5 py-3 font-medium">Stock</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-zinc-50">
                  <td className="px-5 py-3">
                    <Link href={`/products/${p._id}`} className="flex items-center gap-3 font-medium hover:text-brand-600">
                      <ProductImage src={p.image} alt={p.name} className="h-10 w-10 shrink-0 rounded-lg" />
                      <span className="line-clamp-1">{p.name}</span>
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-zinc-600">{p.category}</td>
                  <td className="whitespace-nowrap px-5 py-3">{formatPrice(p.price)}</td>
                  <td className="px-5 py-3">{p.stock}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={isInStock(p) ? "paid" : "failed"} label={isInStock(p) ? "Active" : "Unavailable"} />
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <Button href={`/seller/products/${p._id}/edit`} variant="ghost" size="sm" aria-label={`Edit ${p.name}`}>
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
