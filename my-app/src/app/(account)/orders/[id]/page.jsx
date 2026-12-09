"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { formatDate, formatPrice, orderCode } from "@/lib/format";
import { PROGRESS_STEPS } from "@/lib/orders";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import useLoad from "@/hooks/useLoad";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/Dialog";
import Icon from "@/components/ui/Icons";
import ProductImage from "@/components/ui/ProductImage";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState, ErrorMessage, Loading } from "@/components/ui/States";

export default function OrderDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { token } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useLoad((t) => api.getOrder(id, t), [id]);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  async function handleCancel() {
    setCancelling(true);
    try {
      await api.cancelOrder(token, id);
      toast.success("Order cancelled");
      setConfirmOpen(false);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(false);
    }
  }

  if (loading) return <Loading />;

  if (error === "Order not found") {
    return <EmptyState title="Order not found" text="This order does not exist or is not yours." action={<Button href="/orders">Back to orders</Button>} />;
  }
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const order = data.order;
  const cancelled = order.status === "cancelled";
  const currentStep = PROGRESS_STEPS.indexOf(order.status);

  return (
    <div>
      <button onClick={() => router.push("/orders")} className="mb-4 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900">
        <Icon name="back" className="h-4 w-4" /> All orders
      </button>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Order {orderCode(order._id)}</h1>
          <p className="mt-1 text-sm text-zinc-500">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {/* Progress */}
      <section className="mb-6 rounded-xl border border-zinc-200 bg-white p-6">
        {cancelled ? (
          <p className="text-sm font-medium text-red-600">This order was cancelled.</p>
        ) : (
          <ol className="flex items-center">
            {PROGRESS_STEPS.map((step, index) => {
              const done = index <= currentStep;
              return (
                <li key={step} className={`flex items-center ${index < PROGRESS_STEPS.length - 1 ? "flex-1" : ""}`}>
                  <div className="flex flex-col items-center gap-2">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                        done ? "bg-brand-600 text-white" : "bg-zinc-100 text-zinc-400"
                      }`}
                    >
                      {done ? <Icon name="check" className="h-4 w-4" /> : index + 1}
                    </span>
                    <span className={`text-xs capitalize ${done ? "font-medium text-zinc-900" : "text-zinc-400"}`}>{step}</span>
                  </div>
                  {index < PROGRESS_STEPS.length - 1 && (
                    <span className={`mx-2 mb-6 h-0.5 flex-1 ${index < currentStep ? "bg-brand-600" : "bg-zinc-200"}`} />
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Items */}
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
        </section>

        {/* Details */}
        <div className="space-y-6">
          <section className="rounded-xl border border-zinc-200 bg-white p-6 text-sm">
            <h2 className="font-semibold">Shipping address</h2>
            <p className="mt-3 whitespace-pre-line text-zinc-600">{order.shippingAddress}</p>
          </section>

          <section className="rounded-xl border border-zinc-200 bg-white p-6 text-sm">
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
              <div className="flex justify-between border-t border-zinc-100 pt-3 text-base font-semibold">
                <dt>Total</dt>
                <dd>{formatPrice(order.totalAmount)}</dd>
              </div>
            </dl>
          </section>

          {/* The backend only lets pending orders be cancelled */}
          {order.status === "pending" && (
            <Button variant="danger" className="w-full" onClick={() => setConfirmOpen(true)}>
              Cancel order
            </Button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        danger
        loading={cancelling}
        title="Cancel this order?"
        message="Your items will go back in stock and this cannot be undone."
        confirmLabel="Yes, cancel order"
        onConfirm={handleCancel}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
