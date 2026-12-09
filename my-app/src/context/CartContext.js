"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

const CartContext = createContext(null);

// The cart lives in the database (your backend). This context keeps a copy so the
// navbar badge and the cart page always show the same numbers.
export function CartProvider({ children }) {
  const { token, user } = useAuth();
  const toast = useToast();
  const isBuyer = user?.role === "buyer";

  // We remember which login the items belong to, so one user never sees another user's cart.
  const [saved, setSaved] = useState({ forToken: null, items: [] }); // items: [{ product, quantity }]
  const items = saved.forToken === token ? saved.items : [];
  const loading = isBuyer && saved.forToken !== token;

  const refresh = useCallback(async () => {
    if (!token || !isBuyer) return;
    try {
      const data = await api.getCart(token);
      // a product can be deleted by its seller, so skip empty ones
      setSaved({ forToken: token, items: data.cart.products.filter((item) => item.product) });
    } catch {
      setSaved({ forToken: token, items: [] });
    }
  }, [token, isBuyer]);

  useEffect(() => {
    // refresh() only sets state after the API call finishes, so this is safe
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (token && isBuyer) refresh();
  }, [token, isBuyer, refresh]);

  // Runs an API call, then reloads the cart and shows a message.
  async function run(action, successMessage) {
    try {
      await action();
      await refresh();
      if (successMessage) toast.success(successMessage);
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  }

  const addItem = (productId) => run(() => api.addToCart(token, productId), "Added to cart");
  const setQuantity = (productId, quantity) => run(() => api.updateCart(token, productId, quantity));
  const removeItem = (productId) => run(() => api.removeFromCart(token, productId), "Removed from cart");

  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, count, subtotal, loading, refresh, addItem, setQuantity, removeItem }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
