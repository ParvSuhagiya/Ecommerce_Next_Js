import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Public pages: navbar on top, footer at the bottom.
export default function StoreLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
      <Footer />
    </>
  );
}
