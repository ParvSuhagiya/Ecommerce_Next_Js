"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { formatDate, formatPrice, orderCode } from "@/lib/format";
import { itemCount } from "@/lib/orders";
import { paginate } from "@/lib/products";
import useLoad from "@/hooks/useLoad";
import Pagination from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState, ErrorMessage, Loading, PageHeader } from "@/components/ui/States";

const TABS = ["all", "pending", "confirmed", "shipped", "delivered", "cancelled"];

export default function AdminOrdersPage() {
  const { data, loading, error, reload } = useLoad(api.getAdminOrders);
  const [tab, setTab] = useState("pending"); // starts on pending orders
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const orders = data.orders;
  const text = search.trim().toLowerCase();

  const filtered = orders.filter((o) => {
    if (tab !== "all" && o.status !== tab) return false;
    if (!text) return true;
    return [orderCode(o._id), o.user?.email, o.user?.username].some((v) => v?.toLowerCase().includes(text));
  });
  const result = paginate(filtered, page, 10);

  return (
    <div>
      <PageHeader title="Orders" text={`${orders.length} orders in total`} />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => {
                setTab(t);
                setPage(1);
              }}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium capitalize ${
                tab === t ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              {t} ({t === "all" ? orders.length : orders.filter((o) => o.status === t).length})
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder="Search order or customer..."
          aria-label="Search orders"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-600 sm:w-64"
        />
      </div>

      {result.items.length === 0 ? (
        <EmptyState title="No orders found" text="Try another status or search." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-100 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-5 py-3 font-medium">Order</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Items</th>
                <th className="px-5 py-3 font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {result.items.map((order) => (
                <tr key={order._id} className="hover:bg-zinc-50">
                  <td className="px-5 py-3.5 font-medium">
                    <Link href={`/admin/orders/${order._id}`} className="text-brand-600 hover:underline">
                      {orderCode(order._id)}
                    </Link>
                  </td>
                  <td className="px-5 py-3.5">
                    <p>{order.user?.username || "Deleted user"}</p>
                    <p className="text-xs text-zinc-500">{order.user?.email}</p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-zinc-600">{formatDate(order.createdAt)}</td>
                  <td className="px-5 py-3.5 text-zinc-600">{itemCount(order)}</td>
                  <td className="whitespace-nowrap px-5 py-3.5 font-medium">{formatPrice(order.totalAmount)}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={order.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={result.page} totalPages={result.totalPages} onChange={setPage} />
    </div>
  );
}
