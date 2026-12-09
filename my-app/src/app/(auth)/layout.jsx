import Link from "next/link";
import Icon from "@/components/ui/Icons";

// Login and register pages: a centered card on a light background.
export default function AuthLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-brand-50 to-white px-4 py-10">
      <Link href="/" className="mb-8 flex items-center gap-2 text-xl font-semibold tracking-tight">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
          <Icon name="bag" className="h-5 w-5" />
        </span>
        Shoply
      </Link>
      <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">{children}</div>
    </div>
  );
}
