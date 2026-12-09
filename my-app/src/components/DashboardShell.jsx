"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Icon from "./ui/Icons";

// Layout for the admin and seller areas: dark sidebar on the left, header on top.
//   links = [{ href, label, icon }]
export default function DashboardShell({ title, links, children }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false); // mobile sidebar

  // "/admin" must only be active on the dashboard itself, not on every admin page
  const isActive = (href) => (href === links[0].href ? pathname === href : pathname.startsWith(href));

  function handleLogout() {
    logout();
    router.push("/");
  }

  return (
    <div className="min-h-screen lg:pl-64">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-zinc-900 text-zinc-300 transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center gap-2 px-6 text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
            <Icon name="bag" className="h-4 w-4" />
          </span>
          <span className="font-semibold">Shoply</span>
          <span className="rounded bg-zinc-700 px-1.5 py-0.5 text-[10px] uppercase tracking-wide">{title}</span>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive(link.href) ? "bg-zinc-800 text-white" : "hover:bg-zinc-800/60 hover:text-white"
              }`}
            >
              <Icon name={link.icon} className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-zinc-800 p-3">
          <Link href="/products" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-zinc-800/60 hover:text-white">
            <Icon name="home" className="h-4 w-4" /> View store
          </Link>
        </div>
      </aside>

      {/* Dark overlay behind the mobile sidebar */}
      {open && <button className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu" />}

      {/* Header + page */}
      <div>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-4 lg:px-8">
          <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 lg:hidden" aria-label="Open menu">
            <Icon name="menu" />
          </button>
          <p className="hidden text-sm text-zinc-500 lg:block">
            Signed in as <span className="font-medium text-zinc-900">{user?.username}</span>
          </p>
          <button onClick={handleLogout} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-100">
            <Icon name="logout" className="h-4 w-4" /> Log out
          </button>
        </header>

        <main className="mx-auto max-w-6xl p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
