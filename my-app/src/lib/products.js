// Pure helper functions for product lists (no React in here).

export const PAGE_SIZE = 8;
export const LOW_STOCK_LIMIT = 5;

export function isInStock(product) {
  return product.isAvailable && product.stock > 0;
}

export function getCategories(products) {
  const counts = {};
  const images = {};
  for (const p of products) {
    counts[p.category] = (counts[p.category] || 0) + 1;
    images[p.category] = images[p.category] || p.image;
  }
  return Object.keys(counts)
    .sort()
    .map((name) => ({ name, count: counts[name], image: images[name] }));
}

export function applyFilters(products, { q, category, min, max, sort }) {
  let list = products.filter((p) => {
    if (q && !`${p.name} ${p.description} ${p.category}`.toLowerCase().includes(q.toLowerCase())) return false;
    if (category && p.category.toLowerCase() !== category.toLowerCase()) return false;
    if (min !== "" && p.price < Number(min)) return false;
    if (max !== "" && p.price > Number(max)) return false;
    return true;
  });

  list = [...list];
  if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); // newest first
  return list;
}

export function paginate(list, page, pageSize = PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  const current = Math.min(Math.max(page, 1), totalPages);
  return {
    items: list.slice((current - 1) * pageSize, current * pageSize),
    page: current,
    totalPages,
  };
}
