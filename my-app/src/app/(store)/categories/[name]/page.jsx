"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import RequireRole from "@/components/RequireRole";
import ProductBrowser from "@/components/ProductBrowser";
import { Loading } from "@/components/ui/States";

export default function CategoryPage() {
  const { name } = useParams();

  return (
    <RequireRole>
      <Suspense fallback={<Loading />}>
        <ProductBrowser fixedCategory={decodeURIComponent(name)} />
      </Suspense>
    </RequireRole>
  );
}
