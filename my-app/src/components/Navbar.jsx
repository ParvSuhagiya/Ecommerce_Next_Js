"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { homeFor } from "@/lib/format";
import Icon from "./ui/Icons";
import Button from "./ui/Button";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
];

export default function Navbar() {
  const { user, ready, logout } = useAuth();
  const { count } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false); // mobile menu
  const [userOpen, setUserOpen] = useState(false); // user dropdown

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  function handleLogout() {
    setUserOpen(false);
    logout();
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Icon name="bag" className="h-4 w-4" />
          </span>
          Shoply
        </Link>

        {/* Desktop links */}
        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive(link.href) ? "bg-brand-50 text-brand-700" : "text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {ready && user?.role === "buyer" && (
            <Link href="/cart" className="relative rounded-lg p-2 text-zinc-600 hover:bg-zinc-100" aria-label={`Cart, ${count} items`}>
              <Icon name="cart" />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-semibold text-white">
                  {count}
                </span>
              )}
            </Link>
          )}

          {ready && !user && (
            <div className="hidden items-center gap-2 sm:flex">
              <Button href="/login" variant="ghost" size="sm">
                Log in
              </Button>
              <Button href="/register" size="sm">
                Sign up
              </Button>
            </div>
          )}

          {ready && user && (
            <div className="relative">
              <button
                onClick={() => setUserOpen(!userOpen)}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-zinc-100"
                aria-expanded={userOpen}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 font-semibold uppercase text-brand-700">
                  {user.username[0]}
                </span>
                <span className="hidden font-medium sm:block">{user.username}</span>
                <Icon name="chevron" className="h-4 w-4 text-zinc-400" />
              </button>

              {userOpen && (
                <>
                  <button className="fixed inset-0 cursor-default" onClick={() => setUserOpen(false)} aria-label="Close menu" />
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg">
                    <div className="border-b border-zinc-100 px-3 py-2">
                      <p className="truncate text-sm font-medium">{user.username}</p>
                      <p className="truncate text-xs text-zinc-500">{user.email}</p>
                    </div>
                    {user.role === "buyer" && (
                      <Link href="/orders" onClick={() => setUserOpen(false)} className="mt-1 block rounded-lg px-3 py-2 text-sm hover:bg-zinc-50">
                        My Orders
                      </Link>
                    )}
                    {user.role !== "buyer" && (
                      <Link href={homeFor(user.role)} onClick={() => setUserOpen(false)} className="mt-1 block rounded-lg px-3 py-2 text-sm hover:bg-zinc-50">
                        {user.role === "admin" ? "Admin Panel" : "Seller Dashboard"}
                      </Link>
                    )}
                    <button onClick={handleLogout} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50">
                      Log out
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Mobile menu button */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 md:hidden" aria-label="Menu">
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav className="border-t border-zinc-100 bg-white px-4 py-3 md:hidden">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                isActive(link.href) ? "bg-brand-50 text-brand-700" : "text-zinc-600"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {ready && !user && (
            <div className="mt-2 flex gap-2">
              <Button href="/login" variant="secondary" className="flex-1">
                Log in
              </Button>
              <Button href="/register" className="flex-1">
                Sign up
              </Button>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
