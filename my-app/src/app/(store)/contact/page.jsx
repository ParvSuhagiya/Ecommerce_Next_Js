import { PageHeader } from "@/components/ui/States";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Contact us" text="We are happy to help with your orders and questions." />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-6">
          <p className="text-sm text-zinc-500">Email</p>
          <p className="mt-1 font-medium">support@shoply.example</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-6">
          <p className="text-sm text-zinc-500">Support hours</p>
          <p className="mt-1 font-medium">Mon - Sat, 10am - 6pm</p>
        </div>
      </div>
    </div>
  );
}
