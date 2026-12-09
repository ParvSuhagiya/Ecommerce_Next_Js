"use client";

import RequireRole from "@/components/RequireRole";
import DashboardShell from "@/components/DashboardShell";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: "grid" },
  { href: "/admin/orders", label: "Orders", icon: "box" },
  { href: "/admin/products", label: "Products", icon: "bag" },
  { href: "/admin/users", label: "Users", icon: "users" },
];

// Every page under /admin is for admins only.
export default function AdminLayout({ children }) {
  return (
    <RequireRole roles={["admin"]}>
      <DashboardShell title="Admin" links={LINKS}>
        {children}
      </DashboardShell>
    </RequireRole>
  );
}
