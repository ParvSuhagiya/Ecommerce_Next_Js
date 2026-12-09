"use client";

import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import useLoad from "@/hooks/useLoad";
import ProductForm from "@/components/ProductForm";
import Button from "@/components/ui/Button";
import { EmptyState, ErrorMessage, Loading, PageHeader } from "@/components/ui/States";

export default function SellerEditProductPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, token } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useLoad((t) => api.getProduct(id, t), [id]);

  if (loading) return <Loading />;
  if (error === "Product not found") {
    return <EmptyState title="Product not found" action={<Button href="/seller">Back to my products</Button>} />;
  }
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  // Sellers can only edit their own products (the backend checks this too)
  if (data.product.seller !== user.id) {
    return <EmptyState title="Not your product" text="You can only edit products you added." action={<Button href="/seller">Back to my products</Button>} />;
  }

  async function handleSubmit(values) {
    await api.editProduct(token, id, values);
    toast.success("Product updated");
    router.push("/seller");
  }

  return (
    <div>
      <PageHeader title="Edit product" text={data.product.name} />
      <ProductForm initial={data.product} showAvailable submitLabel="Save changes" onSubmit={handleSubmit} />
    </div>
  );
}
