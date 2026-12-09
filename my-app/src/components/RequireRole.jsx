"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { homeFor } from "@/lib/format";
import Button from "./ui/Button";
import { Loading } from "./ui/States";

// Wrap a page with this to protect it.
//   <RequireRole>                       -> any logged-in user
//   <RequireRole roles={["admin"]}>     -> only admins
// Guests are sent to the login page and come back here afterwards.
export default function RequireRole({ roles, children }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
    }
  }, [ready, user, router, pathname]);

  if (!ready || !user) return <Loading />;

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-md py-24 text-center">
        <h1 className="text-2xl font-semibold">Access denied</h1>
        <p className="mt-2 text-sm text-zinc-500">Your account does not have permission to view this page.</p>
        <Button href={homeFor(user.role)} className="mt-6">
          Go to my area
        </Button>
      </div>
    );
  }

  return children;
}
