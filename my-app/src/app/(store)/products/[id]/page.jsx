"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { isInStock } from "@/lib/products";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import useLoad from "@/hooks/useLoad";
import RequireRole from "@/components/RequireRole";
import ProductCard from "@/components/ProductCard";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icons";
import ProductImage from "@/components/ui/ProductImage";
import { StockBadge } from "@/components/ui/Badge";
import { EmptyState, ErrorMessage, Loading } from "@/components/ui/States";

export default function ProductDetailsPage() {
  return (
    <RequireRole>
      <ProductDetails />
    </RequireRole>
  );
}

function ProductDetails() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { addItem, items } = useCart();
  const { data, loading, error, reload } = useLoad((token) => api.getProduct(id, token), [id]);
  const { data: allData } = useLoad(api.getProducts);

  if (loading) return <Loading />;

  // The backend answers 404 when the id does not exist
  if (error === "Product not found") {
    return (
      <EmptyState
        title="Product not found"
        text="This product may have been removed."
        action={<Button href="/products">Back to products</Button>}
      />
    );
  }
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const product = data.product;
  const inStock = isInStock(product);
  const inCart = items.find((item) => item.product._id === product._id)?.quantity || 0;
  const isOwner = user.role === "seller" && product.seller === user.id;

  // Other products from the same category
  const related = (allData?.products || [])
    .filter((p) => p.category === product.category && p._id !== product._id)
    .slice(0, 4);

  return (
    <div>
      <button onClick={() => router.back()} className="mb-6 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900">
        <Icon name="back" className="h-4 w-4" /> Back
      </button>

      <div className="grid gap-10 md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100">
          <ProductImage src={product.image} alt={product.name} className="aspect-square w-full" />
        </div>

        <div className="flex flex-col">
          <Link href={`/categories/${encodeURIComponent(product.category)}`} className="text-xs uppercase tracking-wide text-zinc-400 hover:text-brand-600">
            {product.category}
          </Link>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{product.name}</h1>
          <p className="mt-3 text-2xl font-semibold">{formatPrice(product.price)}</p>
          <div className="mt-3">
            <StockBadge inStock={inStock} stock={product.stock} />
          </div>

          <p className="mt-6 whitespace-pre-line leading-relaxed text-zinc-600">{product.description}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            {user.role === "buyer" && (
              <>
                <Button size="lg" disabled={!inStock} onClick={() => addItem(product._id)}>
                  <Icon name="cart" className="h-5 w-5" />
                  {inStock ? "Add to cart" : "Out of stock"}
                </Button>
                {inCart > 0 && (
                  <Button size="lg" variant="secondary" href="/cart">
                    View cart ({inCart})
                  </Button>
                )}
              </>
            )}
            {isOwner && (
              <Button size="lg" variant="secondary" href={`/seller/products/${product._id}/edit`}>
                <Icon name="edit" className="h-5 w-5" /> Edit product
              </Button>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-5 text-xl font-semibold tracking-tight">Related products</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
