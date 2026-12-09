"use client";

import RequireRole from "@/components/RequireRole";
import DashboardShell from "@/components/DashboardShell";

const LINKS = [
  { href: "/seller", label: "My products", icon: "bag" },
  { href: "/seller/products/new", label: "Add product", icon: "plus" },
];

// Every page under /seller is for sellers only.
export default function SellerLayout({ children }) {
  return (
    <RequireRole roles={["seller"]}>
      <DashboardShell title="Seller" links={LINKS}>
        {children}
      </DashboardShell>
    </RequireRole>
  );
}
