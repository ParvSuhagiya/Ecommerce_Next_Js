"use client";

import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { formatPrice, orderCode } from "@/lib/format";
import useLoad from "@/hooks/useLoad";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icons";
import { StatusBadge } from "@/components/ui/Badge";
import { ErrorMessage, Loading } from "@/components/ui/States";

export default function OrderSuccessPage() {
  const { id } = useParams();
  const { data, loading, error, reload } = useLoad((token) => api.getOrder(id, token), [id]);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const order = data.order;

  return (
    <div className="mx-auto max-w-lg text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
        <Icon name="check" className="h-8 w-8" />
      </span>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Thank you for your order!</h1>
      <p className="mt-1 text-sm text-zinc-500">We have received it and will get it ready.</p>

      <div className="mt-8 rounded-xl border border-zinc-200 bg-white p-6 text-left text-sm">
        <dl className="space-y-3">
          <div className="flex justify-between">
            <dt className="text-zinc-500">Order number</dt>
            <dd className="font-semibold">{orderCode(order._id)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-500">Status</dt>
            <dd><StatusBadge status={order.status} /></dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-500">Payment</dt>
            <dd>Cash on delivery</dd>
          </div>
          <div className="flex justify-between border-t border-zinc-100 pt-3 text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatPrice(order.totalAmount)}</dd>
          </div>
        </dl>

        <div className="mt-5 border-t border-zinc-100 pt-4">
          <p className="text-zinc-500">Delivering to</p>
          <p className="mt-1 whitespace-pre-line">{order.shippingAddress}</p>
        </div>
      </div>

      <div className="mt-8 flex justify-center gap-3">
        <Button href={`/orders/${order._id}`}>View order</Button>
        <Button href="/products" variant="secondary">
          Continue shopping
        </Button>
      </div>
    </div>
  );
}
