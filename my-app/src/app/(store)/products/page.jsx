"use client";

import { Suspense } from "react";
import RequireRole from "@/components/RequireRole";
import ProductBrowser from "@/components/ProductBrowser";
import { Loading } from "@/components/ui/States";

export default function ProductsPage() {
  return (
    <RequireRole>
      {/* Suspense is needed because ProductBrowser reads the URL search params */}
      <Suspense fallback={<Loading />}>
        <ProductBrowser />
      </Suspense>
    </RequireRole>
  );
}
