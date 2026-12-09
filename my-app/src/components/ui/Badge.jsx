const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  shipped: "bg-violet-50 text-violet-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-700",
  paid: "bg-emerald-50 text-emerald-700",
  failed: "bg-red-50 text-red-700",
  buyer: "bg-zinc-100 text-zinc-700",
  seller: "bg-sky-50 text-sky-700",
  admin: "bg-brand-50 text-brand-700",
};

// Coloured pill for order status, payment status and user roles.
export function StatusBadge({ status, label }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
        STATUS_STYLES[status] || "bg-zinc-100 text-zinc-700"
      }`}
    >
      {label || status}
    </span>
  );
}

// Green / red "In stock" pill.
export function StockBadge({ inStock, stock }) {
  return inStock ? (
    <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
      In stock{stock <= 5 ? ` - only ${stock} left` : ""}
    </span>
  ) : (
    <span className="inline-block rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">
      Out of stock
    </span>
  );
}
