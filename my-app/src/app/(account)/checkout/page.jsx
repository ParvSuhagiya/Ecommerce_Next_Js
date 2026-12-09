"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import ProductImage from "@/components/ui/ProductImage";
import { EmptyState, Loading, PageHeader } from "@/components/ui/States";

export default function CheckoutPage() {
  const { user, token } = useAuth();
  const { items, subtotal, loading, refresh } = useCart();
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: user.username,
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [placing, setPlacing] = useState(false);

  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  function validate() {
    const found = {};
    if (!form.fullName.trim()) found.fullName = "Full name is required";
    if (!/^\d{10}$/.test(form.phone.trim())) found.phone = "Enter a 10 digit phone number";
    if (!form.address.trim()) found.address = "Address is required";
    if (!form.city.trim()) found.city = "City is required";
    if (!form.state.trim()) found.state = "State is required";
    if (!/^\d{6}$/.test(form.pincode.trim())) found.pincode = "Enter a 6 digit pincode";
    return found;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // The backend stores the address as one piece of text, so we join the fields.
    const shippingAddress = [
      form.fullName.trim(),
      `Phone: ${form.phone.trim()}`,
      form.address.trim(),
      `${form.city.trim()}, ${form.state.trim()} - ${form.pincode.trim()}`,
    ].join("\n");

    setPlacing(true);
    try {
      const data = await api.createOrder(token, { shippingAddress, paymentMethod: "COD" });
      await refresh(); // the backend emptied the cart
      router.push(`/orders/${data.order._id}/success`);
    } catch (err) {
      setFormError(err.message);
      setPlacing(false);
    }
  }

  if (loading && items.length === 0) return <Loading />;

  if (items.length === 0) {
    return (
      <EmptyState
        icon="cart"
        title="Nothing to check out"
        text="Your cart is empty."
        action={<Button href="/products">Browse products</Button>}
      />
    );
  }

  return (
    <div>
      <PageHeader title="Checkout" />

      <form onSubmit={handleSubmit} noValidate className="grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Address + payment */}
        <div className="space-y-6">
          <section className="space-y-5 rounded-xl border border-zinc-200 bg-white p-6">
            <h2 className="font-semibold">Shipping address</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" value={form.fullName} onChange={change("fullName")} error={errors.fullName} autoComplete="name" />
              <Field label="Phone" inputMode="numeric" value={form.phone} onChange={change("phone")} error={errors.phone} autoComplete="tel" />
            </div>
            <Field label="Address" value={form.address} onChange={change("address")} error={errors.address} autoComplete="street-address" />
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="City" value={form.city} onChange={change("city")} error={errors.city} />
              <Field label="State" value={form.state} onChange={change("state")} error={errors.state} />
              <Field label="Pincode" inputMode="numeric" value={form.pincode} onChange={change("pincode")} error={errors.pincode} />
            </div>
          </section>

          <section className="rounded-xl border border-zinc-200 bg-white p-6">
            <h2 className="font-semibold">Payment method</h2>
            <label className="mt-4 flex items-center gap-3 rounded-lg border border-brand-600 bg-brand-50 p-4 text-sm">
              <input type="radio" checked readOnly className="accent-brand-600" />
              <span>
                <span className="block font-medium">Cash on delivery</span>
                <span className="text-zinc-500">Pay when your order arrives</span>
              </span>
            </label>
          </section>
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-xl border border-zinc-200 bg-white p-6 lg:sticky lg:top-24">
          <h2 className="font-semibold">Order summary</h2>
          <ul className="mt-4 space-y-3">
            {items.map(({ product, quantity }) => (
              <li key={product._id} className="flex items-center gap-3 text-sm">
                <ProductImage src={product.image} alt={product.name} className="h-12 w-12 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{product.name}</p>
                  <p className="text-zinc-500">Qty {quantity}</p>
                </div>
                <p>{formatPrice(product.price * quantity)}</p>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-2 border-t border-zinc-100 pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-500">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between border-t border-zinc-100 pt-3 text-lg font-semibold">
              <span>Total</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
          </div>

          {formError && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {formError}
            </p>
          )}

          <Button type="submit" size="lg" loading={placing} className="mt-6 w-full">
            Place order
          </Button>
        </aside>
      </form>
    </div>
  );
}
