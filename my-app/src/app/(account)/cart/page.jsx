"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import { isInStock } from "@/lib/products";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icons";
import ProductImage from "@/components/ui/ProductImage";
import { EmptyState, Loading, PageHeader } from "@/components/ui/States";

export default function CartPage() {
  const { items, count, subtotal, loading, setQuantity, removeItem } = useCart();

  if (loading && items.length === 0) return <Loading />;

  if (items.length === 0) {
    return (
      <EmptyState
        icon="cart"
        title="Your cart is empty"
        text="Add something you like and it will show up here."
        action={<Button href="/products">Browse products</Button>}
      />
    );
  }

  return (
    <div>
      <PageHeader title="Shopping cart" text={`${count} ${count === 1 ? "item" : "items"}`} />

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        {/* Items */}
        <ul className="space-y-3">
          {items.map(({ product, quantity }) => {
            const available = isInStock(product);
            return (
              <li key={product._id} className="flex gap-4 rounded-xl border border-zinc-200 bg-white p-4">
                <Link href={`/products/${product._id}`} className="shrink-0 overflow-hidden rounded-lg bg-zinc-100">
                  <ProductImage src={product.image} alt={product.name} className="h-24 w-24" />
                </Link>

                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex justify-between gap-3">
                    <div>
                      <Link href={`/products/${product._id}`} className="font-medium hover:text-brand-600">
                        {product.name}
                      </Link>
                      <p className="text-sm text-zinc-500">{formatPrice(product.price)} each</p>
                      {!available && <p className="mt-1 text-xs font-medium text-red-600">No longer available</p>}
                    </div>
                    <p className="font-semibold">{formatPrice(product.price * quantity)}</p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    {/* Quantity stepper: 1 up to the available stock */}
                    <div className="inline-flex items-center rounded-lg border border-zinc-200">
                      <button
                        onClick={() => setQuantity(product._id, quantity - 1)}
                        disabled={quantity <= 1}
                        className="p-2 text-zinc-600 hover:bg-zinc-50 disabled:opacity-30"
                        aria-label="Decrease quantity"
                      >
                        <Icon name="minus" className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium" aria-live="polite">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity(product._id, quantity + 1)}
                        disabled={quantity >= product.stock}
                        className="p-2 text-zinc-600 hover:bg-zinc-50 disabled:opacity-30"
                        aria-label="Increase quantity"
                      >
                        <Icon name="plus" className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(product._id)}
                      className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-red-600"
                    >
                      <Icon name="trash" className="h-4 w-4" /> Remove
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Summary */}
        <aside className="h-fit rounded-xl border border-zinc-200 bg-white p-6 lg:sticky lg:top-24">
          <h2 className="font-semibold">Order summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-zinc-500">Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
          </dl>
          <div className="mt-4 flex justify-between border-t border-zinc-100 pt-4 text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <Button href="/checkout" size="lg" className="mt-6 w-full">
            Proceed to checkout
          </Button>
          <Button href="/products" variant="ghost" className="mt-2 w-full">
            Continue shopping
          </Button>
        </aside>
      </div>
    </div>
  );
}
