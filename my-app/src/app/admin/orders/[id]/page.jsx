"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { formatDate, formatPrice, orderCode } from "@/lib/format";
import useLoad from "@/hooks/useLoad";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icons";
import ProductImage from "@/components/ui/ProductImage";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState, ErrorMessage, Loading } from "@/components/ui/States";

export default function AdminOrderDetailsPage() {
  const { id } = useParams();
  // There is no "single order" admin endpoint, so we load the list and pick this order.
  const { data, loading, error, reload } = useLoad(api.getAdminOrders);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const order = data.orders.find((o) => o._id === id);
  if (!order) {
    return <EmptyState title="Order not found" action={<Button href="/admin/orders">Back to orders</Button>} />;
  }

  return (
    <div>
      <Link href="/admin/orders" className="mb-4 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900">
        <Icon name="back" className="h-4 w-4" /> All orders
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Order {orderCode(order._id)}</h1>
          <p className="mt-1 text-sm text-zinc-500">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="font-semibold">Items</h2>
          <ul className="mt-4 divide-y divide-zinc-100">
            {order.products.map((item) => (
              <li key={item._id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                <ProductImage src={item.product?.image} alt={item.product?.name || "Product"} className="h-16 w-16 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.product?.name || "Product no longer available"}</p>
                  <p className="text-sm text-zinc-500">
                    {formatPrice(item.price)} × {item.quantity}
                  </p>
                </div>
                <p className="font-semibold">{formatPrice(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-zinc-100 pt-4 text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(order.totalAmount)}</span>
          </div>
        </section>

        <div className="space-y-6 text-sm">
          <section className="rounded-xl border border-zinc-200 bg-white p-6">
            <h2 className="font-semibold">Customer</h2>
            <p className="mt-3 font-medium">{order.user?.username || "Deleted user"}</p>
            <p className="text-zinc-500">{order.user?.email}</p>
          </section>

          <section className="rounded-xl border border-zinc-200 bg-white p-6">
            <h2 className="font-semibold">Shipping address</h2>
            <p className="mt-3 whitespace-pre-line text-zinc-600">{order.shippingAddress}</p>
          </section>

          <section className="rounded-xl border border-zinc-200 bg-white p-6">
            <h2 className="font-semibold">Payment</h2>
            <dl className="mt-3 space-y-2">
              <div className="flex justify-between">
                <dt className="text-zinc-500">Method</dt>
                <dd>{order.paymentMethod === "COD" ? "Cash on delivery" : order.paymentMethod}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Status</dt>
                <dd><StatusBadge status={order.paymentStatus} /></dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
