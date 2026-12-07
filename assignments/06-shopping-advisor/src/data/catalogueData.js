export const PRODUCTS = [
  { id: 1, name: 'Lenovo IdeaPad', category: 'laptop', price: 45000, stock: 8, ram: '8GB' },
  { id: 2, name: 'ASUS Vivobook', category: 'laptop', price: 55000, stock: 5, ram: '16GB' },
  { id: 3, name: 'MacBook Air', category: 'laptop', price: 90000, stock: 3, ram: '16GB' },
  { id: 4, name: 'Dell Inspiron', category: 'laptop', price: 60000, stock: 0, ram: '16GB' },
  { id: 5, name: 'Logitech Mouse', category: 'accessories', price: 1500, stock: 20 },
  { id: 6, name: 'Mechanical Keyboard', category: 'accessories', price: 3500, stock: 12 },
];

export function parseRamGB(ramString) {
  if (typeof ramString !== 'string') return null;
  const match = ramString.trim().match(/^(\d+(?:\.\d+)?)\s*GB$/i);
  return match ? Number(match[1]) : null;
}

function formatProduct(product) {
  return {
    ...product,
    currency: 'INR',
    inStock: product.stock > 0,
  };
}

export function searchProductByName(products, rawName) {
  if (typeof rawName !== 'string' || rawName.trim().length === 0) {
    return { found: false, matches: [], message: 'Product name must be a non-empty string.' };
  }

  const query = rawName.trim().toLowerCase();
  const exact = products.find((p) => p.name.toLowerCase() === query);
  if (exact) {
    return { found: true, matches: [formatProduct(exact)] };
  }

  const partial = products.filter((p) => p.name.toLowerCase().includes(query));
  if (partial.length > 0) {
    return { found: true, matches: partial.map(formatProduct) };
  }

  return {
    found: false,
    matches: [],
    message: `No product matching "${rawName.trim()}" was found in the store catalogue.`,
  };
}

export function filterCatalogueProducts(products, { category, maxPrice, minRamGB }) {
  const normalizedCategory = typeof category === 'string' ? category.trim().toLowerCase() : '';
  if (!normalizedCategory) {
    return { matches: [], message: 'Category must be a non-empty string.' };
  }

  const matches = products
    .filter((product) => {
      if (product.category.toLowerCase() !== normalizedCategory) return false;
      if (maxPrice !== undefined && product.price > maxPrice) return false;
      if (minRamGB !== undefined) {
        const ramGB = parseRamGB(product.ram);
        if (ramGB === null || ramGB < minRamGB) return false;
      }
      return true;
    })
    .map(formatProduct);

  return {
    category: normalizedCategory,
    filters: {
      ...(maxPrice !== undefined ? { maxPrice } : {}),
      ...(minRamGB !== undefined ? { minRamGB } : {}),
    },
    count: matches.length,
    matches,
  };
}

export function checkProductStock(products, rawName) {
  const result = searchProductByName(products, rawName);
  if (!result.found) {
    return {
      found: false,
      inStock: false,
      message: result.message,
    };
  }

  const items = result.matches.map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    currency: 'INR',
    stock: p.stock,
    inStock: p.stock > 0,
    status: p.stock > 0 ? 'In stock' : 'Out of stock',
  }));

  return {
    found: true,
    items,
  };
}

export function calculateBundleCost(products, items, budget) {
  if (!Array.isArray(items) || items.length === 0) {
    return { valid: false, error: 'At least one item is required for bundle calculation.' };
  }

  const lineItems = [];
  let totalCost = 0;
  let allInStock = true;

  for (const entry of items) {
    const lookup = searchProductByName(products, entry.productName);
    if (!lookup.found) {
      return { valid: false, error: lookup.message };
    }
    const product = lookup.matches[0];
    const quantity = entry.quantity ?? 1;
    const subtotal = product.price * quantity;
    const sufficientStock = product.stock >= quantity;

    if (!sufficientStock) {
      allInStock = false;
    }

    totalCost += subtotal;
    lineItems.push({
      name: product.name,
      unitPrice: product.price,
      quantity,
      subtotal,
      availableStock: product.stock,
      sufficientStock,
    });
  }

  return {
    valid: true,
    currency: 'INR',
    totalCost,
    allInStock,
    ...(budget !== undefined
      ? {
          budget,
          withinBudget: totalCost <= budget,
          remainingBudget: budget - totalCost,
        }
      : {}),
    lineItems,
  };
}
