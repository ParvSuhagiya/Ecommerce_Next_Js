"use client";

import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import useLoad from "@/hooks/useLoad";
import ProductForm from "@/components/ProductForm";
import Button from "@/components/ui/Button";
import { EmptyState, ErrorMessage, Loading, PageHeader } from "@/components/ui/States";

export default function AdminEditProductPage() {
  const { id } = useParams();
  const router = useRouter();
  const { token } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useLoad((t) => api.getProduct(id, t), [id]);

  if (loading) return <Loading />;
  if (error === "Product not found") {
    return <EmptyState title="Product not found" action={<Button href="/admin/products">Back to products</Button>} />;
  }
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  async function handleSubmit(values) {
    await api.updateAdminProduct(token, id, values);
    toast.success("Product updated");
    router.push("/admin/products");
  }

  return (
    <div>
      <PageHeader title="Edit product" text={data.product.name} />
      <ProductForm initial={data.product} showAvailable submitLabel="Save changes" onSubmit={handleSubmit} />
    </div>
  );
}
