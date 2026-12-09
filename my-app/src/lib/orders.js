// Order status helpers shared by the buyer and admin screens.

// The order of a normal, successful order.
export const PROGRESS_STEPS = ["pending", "confirmed", "shipped", "delivered"];

// Tabs on "My Orders".
export const ORDER_TABS = [
  { key: "all", label: "All", match: () => true },
  { key: "active", label: "Active", match: (o) => ["pending", "confirmed", "shipped"].includes(o.status) },
  { key: "delivered", label: "Delivered", match: (o) => o.status === "delivered" },
  { key: "cancelled", label: "Cancelled", match: (o) => o.status === "cancelled" },
];

export function itemCount(order) {
  return order.products.reduce((sum, item) => sum + item.quantity, 0);
}
