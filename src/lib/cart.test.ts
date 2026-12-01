import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const CART_KEY = "chef4-cart";

function setupCartStorage() {
  const store: Record<string, string> = {};
  const dispatchSpy = vi.fn();

  Object.defineProperty(globalThis, "window", {
    value: {
      localStorage: {
        getItem: (key: string) => (key === CART_KEY ? store[CART_KEY] ?? null : null),
        setItem: (key: string, value: string) => { store[key] = value; },
        removeItem: (key: string) => { delete store[key]; },
      },
      dispatchEvent: dispatchSpy,
    },
    configurable: true,
  });

  Object.defineProperty(globalThis, "localStorage", {
    value: store,
    configurable: true,
  });

  return { store, dispatchSpy };
}

function teardownCartStorage() {
  vi.restoreAllMocks();
  delete (globalThis as any).window;
  delete (globalThis as any).localStorage;
}

describe("cart-store", () => {
  beforeEach(() => {
    setupCartStorage();
  });

  afterEach(() => {
    teardownCartStorage();
  });

  async function importCartStore() {
    return await import("./cart-store");
  }

  describe("readCart / writeCart", () => {
    it("returns empty array when no cart exists", async () => {
      const { readCart } = await importCartStore();
      expect(readCart()).toEqual([]);
    });

    it("persists and reads cart groups", async () => {
      const { writeCart, readCart } = await importCartStore();
      const groups = [
        {
          merchantId: "m-1",
          merchantName: "Terra Lagos",
          merchantSlug: "terra-lagos",
          merchantAddress: "14B Admiralty Way",
          items: [
            {
              id: "cart-1",
              merchantId: "m-1",
              merchantName: "Terra Lagos",
              merchantSlug: "terra-lagos",
              merchantAddress: "14B Admiralty Way",
              productId: "p-1",
              name: "Short Rib",
              unitPrice: 18500,
              quantity: 2,
              imageUrl: "/images/hero/hero-chef.jpg",
              modifiers: [],
              specialInstructions: "Extra spicy",
            },
          ],
        },
      ];
      writeCart(groups);
      const read = readCart();
      expect(read).toHaveLength(1);
      expect(read[0].merchantId).toBe("m-1");
      expect(read[0].items[0].quantity).toBe(2);
    });
  });

  describe("cartCount", () => {
    it("returns 0 for empty cart", async () => {
      const { cartCount } = await importCartStore();
      expect(cartCount()).toBe(0);
    });

    it("sums quantities across groups", async () => {
      const { writeCart, cartCount } = await importCartStore();
      writeCart([
        {
          merchantId: "m-1",
          merchantName: "Terra Lagos",
          merchantSlug: "terra-lagos",
          merchantAddress: "14B Admiralty Way",
          items: [
            { id: "c-1", merchantId: "m-1", merchantName: "Terra Lagos", merchantSlug: "terra-lagos", merchantAddress: "14B Admiralty Way", productId: "p-1", name: "Item A", unitPrice: 1000, quantity: 2, imageUrl: "", modifiers: [] },
            { id: "c-2", merchantId: "m-1", merchantName: "Terra Lagos", merchantSlug: "terra-lagos", merchantAddress: "14B Admiralty Way", productId: "p-2", name: "Item B", unitPrice: 2000, quantity: 3, imageUrl: "", modifiers: [] },
          ],
        },
      ]);
      expect(cartCount()).toBe(5);
    });
  });

  describe("addCartItem", () => {
    it("adds a new item to a new merchant group", async () => {
      const { addCartItem } = await importCartStore();
      const count = addCartItem(
        {
          merchantId: "m-1",
          merchantName: "Terra Lagos",
          merchantSlug: "terra-lagos",
          merchantAddress: "14B Admiralty Way",
          productId: "p-1",
          name: "Short Rib",
          unitPrice: 18500,
          imageUrl: "/images/hero/hero-chef.jpg",
          modifiers: [],
        },
        1,
      );
      expect(count).toBe(1);
    });

    it("increments quantity for existing item with same modifiers", async () => {
      const { addCartItem, cartCount } = await importCartStore();
      addCartItem({
        merchantId: "m-1",
        merchantName: "Terra Lagos",
        merchantSlug: "terra-lagos",
        merchantAddress: "14B Admiralty Way",
        productId: "p-1",
        name: "Short Rib",
        unitPrice: 18500,
        imageUrl: "/images/hero/hero-chef.jpg",
        modifiers: [],
      });
      const count = addCartItem({
        merchantId: "m-1",
        merchantName: "Terra Lagos",
        merchantSlug: "terra-lagos",
        merchantAddress: "14B Admiralty Way",
        productId: "p-1",
        name: "Short Rib",
        unitPrice: 18500,
        imageUrl: "/images/hero/hero-chef.jpg",
        modifiers: [],
      });
      expect(count).toBe(2);
    });

    it("creates separate entry for different modifiers", async () => {
      const { addCartItem, cartCount } = await importCartStore();
      addCartItem({
        merchantId: "m-1",
        merchantName: "Terra Lagos",
        merchantSlug: "terra-lagos",
        merchantAddress: "14B Admiralty Way",
        productId: "p-1",
        name: "Short Rib",
        unitPrice: 18500,
        imageUrl: "/images/hero/hero-chef.jpg",
              modifiers: ["Mild"],
      });
      const count = addCartItem({
        merchantId: "m-1",
        merchantName: "Terra Lagos",
        merchantSlug: "terra-lagos",
        merchantAddress: "14B Admiralty Way",
        productId: "p-1",
        name: "Short Rib",
        unitPrice: 18500,
        imageUrl: "/images/hero/hero-chef.jpg",
              modifiers: ["Spicy"],
      });
      expect(count).toBe(2);
    });

    it("groups items by merchant", async () => {
      const { addCartItem, readCart } = await importCartStore();
      addCartItem({
        merchantId: "m-1",
        merchantName: "Terra Lagos",
        merchantSlug: "terra-lagos",
        merchantAddress: "14B Admiralty Way",
        productId: "p-1",
        name: "Item A",
        unitPrice: 1000,
        imageUrl: "",
        modifiers: [],
      });
      addCartItem({
        merchantId: "m-2",
        merchantName: "L'Amour",
        merchantSlug: "lamour-bakery",
        merchantAddress: "7 Bishop Oluwole",
        productId: "p-2",
        name: "Item B",
        unitPrice: 2000,
        imageUrl: "",
        modifiers: [],
      });
      const groups = readCart();
      expect(groups).toHaveLength(2);
      expect(groups[0].merchantId).toBe("m-1");
      expect(groups[1].merchantId).toBe("m-2");
    });
  });

  describe("updateCartItemQuantity", () => {
    it("updates quantity of existing item", async () => {
      const { addCartItem, updateCartItemQuantity, readCart } = await importCartStore();
      addCartItem({
        merchantId: "m-1",
        merchantName: "Terra Lagos",
        merchantSlug: "terra-lagos",
        merchantAddress: "14B Admiralty Way",
        productId: "p-1",
        name: "Short Rib",
        unitPrice: 18500,
        imageUrl: "/images/hero/hero-chef.jpg",
        modifiers: [],
      });
      const groups = readCart();
      const itemId = groups[0].items[0].id;
      updateCartItemQuantity("m-1", itemId, 5);
      const updated = readCart();
      expect(updated[0].items[0].quantity).toBe(5);
    });

    it("clamps quantity to minimum 1", async () => {
      const { addCartItem, updateCartItemQuantity, readCart } = await importCartStore();
      addCartItem({
        merchantId: "m-1",
        merchantName: "Terra Lagos",
        merchantSlug: "terra-lagos",
        merchantAddress: "14B Admiralty Way",
        productId: "p-1",
        name: "Short Rib",
        unitPrice: 18500,
        imageUrl: "/images/hero/hero-chef.jpg",
        modifiers: [],
      });
      const groups = readCart();
      const itemId = groups[0].items[0].id;
      updateCartItemQuantity("m-1", itemId, 0);
      const updated = readCart();
      expect(updated[0].items[0].quantity).toBe(1);
    });
  });

  describe("removeCartItem", () => {
    it("removes an item from a group", async () => {
      const { addCartItem, removeCartItem, readCart } = await importCartStore();
      addCartItem({
        merchantId: "m-1",
        merchantName: "Terra Lagos",
        merchantSlug: "terra-lagos",
        merchantAddress: "14B Admiralty Way",
        productId: "p-1",
        name: "Short Rib",
        unitPrice: 18500,
        imageUrl: "/images/hero/hero-chef.jpg",
        modifiers: [],
      });
      const groups = readCart();
      const itemId = groups[0].items[0].id;
      removeCartItem("m-1", itemId);
      const remaining = readCart();
      expect(remaining).toHaveLength(0);
    });

    it("removes empty merchant group", async () => {
      const { addCartItem, removeCartItem, readCart } = await importCartStore();
      addCartItem({
        merchantId: "m-1",
        merchantName: "Terra Lagos",
        merchantSlug: "terra-lagos",
        merchantAddress: "14B Admiralty Way",
        productId: "p-1",
        name: "Short Rib",
        unitPrice: 18500,
        imageUrl: "/images/hero/hero-chef.jpg",
        modifiers: [],
      });
      const groups = readCart();
      const itemId = groups[0].items[0].id;
      removeCartItem("m-1", itemId);
      const remaining = readCart();
      expect(remaining).toHaveLength(0);
    });
  });
});
