"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { paginate } from "@/lib/products";
import useLoad from "@/hooks/useLoad";
import Pagination from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState, ErrorMessage, Loading, PageHeader } from "@/components/ui/States";

// Users + their orders, loaded together so we can count each user's orders.
async function loadUsers(token) {
  const [users, orders] = await Promise.all([api.getAdminUsers(token), api.getAdminOrders(token)]);
  return { users: users.users, orders: orders.orders };
}

export default function AdminUsersPage() {
  const { data, loading, error, reload } = useLoad(loadUsers);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const text = search.trim().toLowerCase();
  const filtered = data.users.filter((u) => !text || `${u.username} ${u.email}`.toLowerCase().includes(text));
  const result = paginate(filtered, page, 10);

  const orderCount = (userId) => data.orders.filter((o) => o.user?._id === userId).length;

  return (
    <div>
      <PageHeader title="Users" text={`${data.users.length} registered users`} />

      <input
        type="search"
        placeholder="Search by name or email..."
        aria-label="Search users"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        className="mb-4 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-600 sm:w-72"
      />

      {result.items.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-100 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Joined</th>
                <th className="px-5 py-3 font-medium">Orders</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {result.items.map((u) => (
                <tr key={u._id} className="hover:bg-zinc-50">
                  <td className="px-5 py-3.5 font-medium">{u.username}</td>
                  <td className="px-5 py-3.5 text-zinc-600">{u.email}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={u.role} /></td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-zinc-600">{formatDate(u.createdAt)}</td>
                  <td className="px-5 py-3.5">{orderCount(u._id)}</td>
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
