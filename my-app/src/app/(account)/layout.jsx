"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RequireRole from "@/components/RequireRole";

// Buyer-only pages (cart, checkout, orders). Guests are sent to the login page.
export default function AccountLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <RequireRole roles={["buyer"]}>{children}</RequireRole>
      </main>
      <Footer />
    </>
  );
}
