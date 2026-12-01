export type CartItem = {
  id: string;
  merchantId: string;
  merchantName: string;
  merchantSlug: string;
  merchantAddress: string;
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  imageUrl: string;
  modifiers: string[];
  specialInstructions?: string;
};

export type CartGroup = {
  merchantId: string;
  merchantName: string;
  merchantSlug: string;
  merchantAddress: string;
  items: CartItem[];
};

const CART_KEY = "chef4-cart";

export function readCart(): CartGroup[] {
  if (typeof window === "undefined") return [];
  try {
    const value = window.localStorage.getItem(CART_KEY);
    return value ? (JSON.parse(value) as CartGroup[]) : [];
  } catch {
    return [];
  }
}

export function writeCart(groups: CartGroup[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CART_KEY, JSON.stringify(groups));
  window.dispatchEvent(new Event("chef4-cart-updated"));
}

export function cartCount(groups: CartGroup[] = readCart()) {
  return groups.reduce((total, group) => total + group.items.reduce((sum, item) => sum + item.quantity, 0), 0);
}

export function addCartItem(item: Omit<CartItem, "id" | "quantity">, quantity = 1) {
  const groups = readCart();
  let group = groups.find((entry) => entry.merchantId === item.merchantId);
  if (!group) {
    group = {
      merchantId: item.merchantId,
      merchantName: item.merchantName,
      merchantSlug: item.merchantSlug,
      merchantAddress: item.merchantAddress,
      items: [],
    };
    groups.push(group);
  }

  const existing = group.items.find((entry) =>
    entry.productId === item.productId &&
    entry.specialInstructions === item.specialInstructions &&
    JSON.stringify(entry.modifiers) === JSON.stringify(item.modifiers)
  );

  if (existing) {
    existing.quantity += quantity;
  } else {
    group.items.push({
      ...item,
      id: `cart-${item.productId}-${Date.now()}`,
      quantity,
    });
  }

  writeCart(groups);
  return cartCount(groups);
}

export function updateCartItemQuantity(merchantId: string, itemId: string, quantity: number) {
  const groups = readCart();
  for (const group of groups) {
    if (group.merchantId !== merchantId) continue;
    const item = group.items.find((entry) => entry.id === itemId);
    if (item) item.quantity = Math.max(1, quantity);
  }
  writeCart(groups);
}

export function removeCartItem(merchantId: string, itemId: string) {
  const groups = readCart()
    .map((group) =>
      group.merchantId === merchantId
        ? { ...group, items: group.items.filter((item) => item.id !== itemId) }
        : group,
    )
    .filter((group) => group.items.length > 0);
  writeCart(groups);
}
