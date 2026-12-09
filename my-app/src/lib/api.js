// Every call to your backend lives in this file, so pages never deal with fetch details.
//
// Your backend reads the login token in two different ways:
//   - GET routes and the admin routes  -> "Authorization: Bearer <token>" header
//   - POST / PUT / DELETE routes       -> "token" field inside the JSON body
// The `tokenIn` option below handles both.

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = "GET", token, body, tokenIn = "header" } = {}) {
  const headers = { "Content-Type": "application/json" };
  let payload = body;

  if (token && tokenIn === "header") headers.Authorization = `Bearer ${token}`;
  if (token && tokenIn === "body") payload = { ...body, token };

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: payload ? JSON.stringify(payload) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    // the server sent no JSON (for example an unexpected crash)
  }

  if (!res.ok) {
    throw new ApiError(data?.message || "Something went wrong. Please try again.", res.status);
  }
  return data;
}

export const api = {
  // ---------- Auth ----------
  login: (email, password) => request("/auth/login", { method: "POST", body: { email, password } }),
  register: (form) => request("/auth/register", { method: "POST", body: form }),

  // ---------- Products (any logged-in user) ----------
  getProducts: (token) => request("/products", { token }),
  getProduct: (id, token) => request(`/products/${id}`, { token }),

  // ---------- Seller: manage own products ----------
  createProduct: async (token, product) => {
    try {
      return await request("/products/create", { method: "POST", token, tokenIn: "body", body: product });
    } catch (err) {
      // The create route currently crashes after saving (see notes), so it answers without a message.
      if (err.status === 500) {
        throw new ApiError("We could not confirm the product was saved. Please check your products list.", 500);
      }
      throw err;
    }
  },
  editProduct: (token, productId, product) =>
    request("/products/edit", { method: "PUT", token, tokenIn: "body", body: { productId, ...product } }),
  deleteProduct: (token, productId) =>
    request("/products/delete", { method: "DELETE", token, tokenIn: "body", body: { productId } }),

  // ---------- Cart (buyer) ----------
  getCart: (token) => request("/cart", { token }),
  addToCart: (token, productId) =>
    request("/cart/add", { method: "POST", token, tokenIn: "body", body: { productId } }),
  updateCart: (token, productId, quantity) =>
    request("/cart/update", { method: "PUT", token, tokenIn: "body", body: { productId, quantity } }),
  removeFromCart: (token, productId) =>
    request("/cart/remove", { method: "DELETE", token, tokenIn: "body", body: { productId } }),

  // ---------- Orders (buyer) ----------
  getOrders: (token) => request("/orders", { token }),
  getOrder: (id, token) => request(`/orders/${id}`, { token }),
  createOrder: (token, order) =>
    request("/orders/create", { method: "POST", token, tokenIn: "body", body: order }),
  cancelOrder: (token, orderId) =>
    request("/orders/cancel", { method: "POST", token, tokenIn: "body", body: { orderId } }),

  // ---------- Admin ----------
  getAdminOrders: (token) => request("/admin/orders", { token }),
  getAdminUsers: (token) => request("/admin/orders/users", { token }),
  getAdminProducts: (token) => request("/admin/products", { token }),
  updateAdminProduct: (token, id, product) =>
    request(`/admin/products/${id}`, { method: "PUT", token, body: product }),
  deleteAdminProduct: (token, id) => request(`/admin/products/${id}`, { method: "DELETE", token }),
};
