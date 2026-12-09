import { PageHeader } from "@/components/ui/States";

const SECTIONS = [
  { title: "Orders", text: "An order is placed when you press Place Order. Pending orders can be cancelled by you before they are confirmed." },
  { title: "Payment", text: "Payment is Cash on Delivery. You pay when your order arrives." },
  { title: "Accounts", text: "You are responsible for keeping your password safe and for the activity on your account." },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Terms & conditions" />
      <div className="space-y-6">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="font-semibold">{s.title}</h2>
            <p className="mt-1 leading-relaxed text-zinc-600">{s.text}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
