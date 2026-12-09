"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { formatDate, formatPrice, orderCode } from "@/lib/format";
import { ORDER_TABS, itemCount } from "@/lib/orders";
import useLoad from "@/hooks/useLoad";
import Button from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState, ErrorMessage, Loading, PageHeader } from "@/components/ui/States";

export default function OrdersPage() {
  const { data, loading, error, reload } = useLoad(api.getOrders);
  const [tab, setTab] = useState("all");

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const currentTab = ORDER_TABS.find((t) => t.key === tab);
  const orders = data.orders.filter(currentTab.match);

  return (
    <div>
      <PageHeader title="My orders" />

      {/* Status filter tabs */}
      <div className="mb-6 flex gap-1 overflow-x-auto border-b border-zinc-200">
        {ORDER_TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium ${
              tab === t.key ? "border-brand-600 text-brand-700" : "border-transparent text-zinc-500 hover:text-zinc-900"
            }`}
          >
            {t.label} ({data.orders.filter(t.match).length})
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders here"
          text={tab === "all" ? "When you place an order it will show up here." : "No orders match this filter."}
          action={tab === "all" && <Button href="/products">Start shopping</Button>}
        />
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order._id}>
              <Link
                href={`/orders/${order._id}`}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-5 transition-shadow hover:shadow-md"
              >
                <div>
                  <p className="font-semibold">{orderCode(order._id)}</p>
                  <p className="mt-0.5 text-sm text-zinc-500">
                    {formatDate(order.createdAt)} · {itemCount(order)} {itemCount(order) === 1 ? "item" : "items"}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <StatusBadge status={order.status} />
                  <p className="w-24 text-right font-semibold">{formatPrice(order.totalAmount)}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
