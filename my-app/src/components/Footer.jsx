import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-zinc-500 sm:flex-row">
        <p>© {new Date().getFullYear()} Shoply. All rights reserved.</p>
        <div className="flex gap-6">
          <Link href="/about" className="hover:text-zinc-900">About</Link>
          <Link href="/contact" className="hover:text-zinc-900">Contact</Link>
          <Link href="/terms" className="hover:text-zinc-900">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
