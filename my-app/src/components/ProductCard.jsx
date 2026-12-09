"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import { isInStock } from "@/lib/products";
import Button from "./ui/Button";
import ProductImage from "./ui/ProductImage";

// One product in a grid. Buyers also get an "Add to cart" button.
export default function ProductCard({ product }) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const inStock = isInStock(product);

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-shadow hover:shadow-md">
      <Link href={`/products/${product._id}`} className="relative block aspect-square overflow-hidden bg-zinc-100">
        <ProductImage
          src={product.image}
          alt={product.name}
          className={`h-full w-full transition-transform duration-300 group-hover:scale-105 ${inStock ? "" : "opacity-50"}`}
        />
        {!inStock && (
          <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-zinc-700">
            Out of stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs uppercase tracking-wide text-zinc-400">{product.category}</p>
        <Link href={`/products/${product._id}`} className="mt-1 line-clamp-1 font-medium hover:text-brand-600">
          {product.name}
        </Link>
        <p className="mt-1 font-semibold">{formatPrice(product.price)}</p>

        {user?.role === "buyer" && (
          <Button variant="secondary" size="sm" className="mt-4" disabled={!inStock} onClick={() => addItem(product._id)}>
            {inStock ? "Add to cart" : "Unavailable"}
          </Button>
        )}
      </div>
    </div>
  );
}
