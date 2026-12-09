"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Icon from "@/components/ui/Icons";

const LINKS = [
  { href: "/orders", label: "My Orders", icon: "box" },
  { href: "/cart", label: "My Cart", icon: "cart" },
];

// Order pages have a small sidebar on the left.
export default function OrdersLayout({ children }) {
  const { user } = useAuth();
  const pathname = usePathname();

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
      <aside className="h-fit rounded-xl border border-zinc-200 bg-white p-3 lg:sticky lg:top-24">
        <div className="mb-2 flex items-center gap-3 border-b border-zinc-100 px-3 pb-3 pt-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 font-semibold uppercase text-brand-700">
            {user.username[0]}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user.username}</p>
            <p className="truncate text-xs text-zinc-500">{user.email}</p>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium ${
                pathname.startsWith(link.href) ? "bg-brand-50 text-brand-700" : "text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              <Icon name={link.icon} className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="min-w-0">{children}</div>
    </div>
  );
}
