"use client";

import Link from "next/link";
import { api } from "@/lib/api";
import { formatDate, formatPrice, orderCode } from "@/lib/format";
import { LOW_STOCK_LIMIT } from "@/lib/products";
import useLoad from "@/hooks/useLoad";
import { StatusBadge } from "@/components/ui/Badge";
import { ErrorMessage, Loading, PageHeader, StatCard } from "@/components/ui/States";

// The dashboard numbers are counted in the browser from the three admin lists.
async function loadDashboard(token) {
  const [orders, products, users] = await Promise.all([
    api.getAdminOrders(token),
    api.getAdminProducts(token),
    api.getAdminUsers(token),
  ]);
  return { orders: orders.orders, products: products.products, users: users.users };
}

export default function AdminDashboardPage() {
  const { data, loading, error, reload } = useLoad(loadDashboard);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const { orders, products, users } = data;
  const count = (...statuses) => orders.filter((o) => statuses.includes(o.status)).length;
  const lowStock = products.filter((p) => p.stock <= LOW_STOCK_LIMIT);

  return (
    <div>
      <PageHeader title="Dashboard" text="A quick look at your store." />

      {/* Order statistics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total orders" value={orders.length} />
        <StatCard label="Pending orders" value={count("pending")} tone="warning" />
        <StatCard label="In progress" value={count("confirmed", "shipped")} />
        <StatCard label="Delivered" value={count("delivered")} tone="success" />
        <StatCard label="Cancelled" value={count("cancelled")} tone="danger" />
        <StatCard label="Products" value={products.length} />
        <StatCard label="Customers" value={users.filter((u) => u.role === "buyer").length} />
        <StatCard label="Low stock" value={lowStock.length} tone={lowStock.length ? "warning" : "default"} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Recent orders */}
        <section className="rounded-xl border border-zinc-200 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
            <h2 className="font-semibold">Recent orders</h2>
            <Link href="/admin/orders" className="text-sm font-medium text-brand-600 hover:underline">
              View all
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-zinc-500">No orders yet.</p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {orders.slice(0, 6).map((order) => (
                <li key={order._id}>
                  <Link href={`/admin/orders/${order._id}`} className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm hover:bg-zinc-50">
                    <div className="min-w-0">
                      <p className="font-medium">{orderCode(order._id)}</p>
                      <p className="truncate text-zinc-500">
                        {order.user?.username || "Deleted user"} · {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={order.status} />
                      <span className="w-20 text-right font-medium">{formatPrice(order.totalAmount)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Low stock */}
        <section className="rounded-xl border border-zinc-200 bg-white">
          <div className="border-b border-zinc-100 px-5 py-4">
            <h2 className="font-semibold">Low stock</h2>
            <p className="text-xs text-zinc-500">{LOW_STOCK_LIMIT} or fewer left</p>
          </div>
          {lowStock.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-zinc-500">All products are well stocked.</p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {lowStock.slice(0, 6).map((p) => (
                <li key={p._id}>
                  <Link href={`/admin/products/${p._id}/edit`} className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm hover:bg-zinc-50">
                    <span className="truncate font-medium">{p.name}</span>
                    <span className={p.stock === 0 ? "font-medium text-red-600" : "text-amber-600"}>
                      {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
