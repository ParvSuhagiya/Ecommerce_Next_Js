// Small helpers for showing prices, dates and order numbers.

export function formatPrice(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// The backend has no order number, so we show the last 8 characters of the id.
export function orderCode(id) {
  return `#${String(id).slice(-8).toUpperCase()}`;
}

// Where each role lands after logging in.
export function homeFor(role) {
  if (role === "admin") return "/admin";
  if (role === "seller") return "/seller";
  return "/products";
}
