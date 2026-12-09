"use client";

import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import ProductForm from "@/components/ProductForm";
import { PageHeader } from "@/components/ui/States";

export default function NewProductPage() {
  const router = useRouter();
  const { token } = useAuth();
  const toast = useToast();

  async function handleSubmit(values) {
    // "isAvailable" is not accepted when creating, so leave it out
    const { isAvailable, ...product } = values;
    await api.createProduct(token, product);
    toast.success("Product added");
    router.push("/seller");
  }

  return (
    <div>
      <PageHeader title="Add product" text="Fill in the details of your new product." />
      <ProductForm submitLabel="Add product" onSubmit={handleSubmit} />
    </div>
  );
}
