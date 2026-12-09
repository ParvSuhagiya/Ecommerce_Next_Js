import { PageHeader } from "@/components/ui/States";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="About Shoply" />
      <div className="space-y-4 leading-relaxed text-zinc-600">
        <p>
          Shoply is a simple online store where sellers list their products and buyers can shop with confidence.
        </p>
        <p>
          We keep things easy: browse products, add what you like to your cart, and place your order.
          You pay with cash when your order is delivered.
        </p>
      </div>
    </div>
  );
}
