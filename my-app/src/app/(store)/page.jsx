"use client";

import Link from "next/link";
import { api } from "@/lib/api";
import { getCategories } from "@/lib/products";
import { useAuth } from "@/context/AuthContext";
import useLoad from "@/hooks/useLoad";
import Button from "@/components/ui/Button";
import ProductCard from "@/components/ProductCard";
import ProductImage from "@/components/ui/ProductImage";
import { Loading } from "@/components/ui/States";

export default function HomePage() {
  const { user, ready } = useAuth();

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-brand-50 to-white px-6 py-16 text-center sm:py-24">
        <h1 className="mx-auto max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Good things, simply delivered.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-zinc-600">
          Discover products from our sellers and pay when they arrive at your door.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button href="/products" size="lg">
            Shop now
          </Button>
          {ready && !user && (
            <Button href="/register" variant="secondary" size="lg">
              Create account
            </Button>
          )}
        </div>
      </section>

      {/* The product list needs a login (the backend requires a token) */}
      {ready && user && <HomeProducts />}
      {ready && !user && (
        <section className="rounded-2xl border border-zinc-200 bg-white p-8 text-center">
          <h2 className="text-lg font-semibold">Log in to browse the store</h2>
          <p className="mt-1 text-sm text-zinc-500">Sign in or create a free account to see all products.</p>
          <Button href="/login" className="mt-5">
            Log in
          </Button>
        </section>
      )}
    </div>
  );
}

// Categories + newest products (only shown to logged-in users)
function HomeProducts() {
  const { data, loading } = useLoad(api.getProducts);

  if (loading) return <Loading text="Loading products..." />;
  if (!data) return null;

  const categories = getCategories(data.products);
  const newest = [...data.products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4);

  return (
    <>
      {categories.length > 0 && (
        <section>
          <div className="mb-5 flex items-end justify-between">
            <h2 className="text-xl font-semibold tracking-tight">Shop by category</h2>
            <Link href="/categories" className="text-sm font-medium text-brand-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {categories.slice(0, 4).map((c) => (
              <Link
                key={c.name}
                href={`/categories/${encodeURIComponent(c.name)}`}
                className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-zinc-100"
              >
                <ProductImage src={c.image} alt={c.name} className="h-full w-full transition-transform duration-300 group-hover:scale-105" />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/60 to-transparent p-4">
                  <span className="font-medium text-white">{c.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {newest.length > 0 && (
        <section>
          <div className="mb-5 flex items-end justify-between">
            <h2 className="text-xl font-semibold tracking-tight">New arrivals</h2>
            <Link href="/products" className="text-sm font-medium text-brand-600 hover:underline">
              See all products
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {newest.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
