"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { homeFor } from "@/lib/format";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";

const ROLES = [
  { value: "buyer", label: "Buyer", text: "Shop products" },
  { value: "seller", label: "Seller", text: "Sell products" },
];

export default function RegisterPage() {
  const { user, ready, register } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({ username: "", email: "", password: "", role: "buyer" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (ready && user) router.replace(homeFor(user.role));
  }, [ready, user, router]);

  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
      <p className="mt-1 text-sm text-zinc-500">It only takes a minute</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <Field label="Username" required autoComplete="username" value={form.username} onChange={change("username")} />
        <Field label="Email" type="email" required autoComplete="email" value={form.email} onChange={change("email")} />
        <Field label="Password" type="password" required autoComplete="new-password" value={form.password} onChange={change("password")} />

        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-zinc-700">I want to</legend>
          <div className="grid grid-cols-2 gap-3">
            {ROLES.map((role) => (
              <label
                key={role.value}
                className={`cursor-pointer rounded-lg border p-3 text-sm transition-colors ${
                  form.role === role.value ? "border-brand-600 bg-brand-50" : "border-zinc-200 hover:bg-zinc-50"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={role.value}
                  checked={form.role === role.value}
                  onChange={change("role")}
                  className="sr-only"
                />
                <span className="block font-medium">{role.label}</span>
                <span className="text-xs text-zinc-500">{role.text}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <Button type="submit" loading={loading} className="w-full">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-500">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-brand-600 hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}
