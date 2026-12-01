import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import type { NextRequest } from "next/server";

const CART_KEY = "chef4-cart";

function makeReq(url: string, init: RequestInit = {}): NextRequest {
  return new Request(url, init) as unknown as NextRequest;
}

function setupCartStorage() {
  const store: Record<string, string> = {};
  Object.defineProperty(globalThis, "window", {
    value: {
      localStorage: {
        getItem: (key: string) => (key === CART_KEY ? store[CART_KEY] ?? null : null),
        setItem: (key: string, value: string) => { store[key] = value; },
        removeItem: (key: string) => { delete store[key]; },
      },
      dispatchEvent: vi.fn(),
    },
    configurable: true,
  });
  return { store };
}

function teardownCartStorage() {
  vi.restoreAllMocks();
  delete (globalThis as any).window;
}

describe("ai/search API route", () => {
  beforeEach(() => {
    setupCartStorage();
  });
  afterEach(() => {
    teardownCartStorage();
  });

  it("parses natural language query and returns filters", async () => {
    const { POST } = await import("./search/route");
    const res = await POST(makeReq("http://localhost/api/ai/search", {
      method: "POST",
      body: JSON.stringify({ query: "healthy organic dinner under 10k" }),
    }));
    const data = await res.json();
    expect(data.filters.dietary).toContain("Organic");
    expect(data.filters.maxPrice).toBe(10000);
    expect(data.filters.category).toBe("restaurant");
    expect(data.hints.length).toBeGreaterThan(0);
    expect(data.count).toBeGreaterThan(0);
  });

  it("returns empty filters for unrecognized query", async () => {
    const { POST } = await import("./search/route");
    const res = await POST(makeReq("http://localhost/api/ai/search", {
      method: "POST",
      body: JSON.stringify({ query: "random text" }),
    }));
    const data = await res.json();
    expect(data.filters).toEqual({});
    expect(data.hints).toEqual([]);
  });

  it("handles missing query gracefully", async () => {
    const { POST } = await import("./search/route");
    const res = await POST(makeReq("http://localhost/api/ai/search", {
      method: "POST",
      body: JSON.stringify({}),
    }));
    const data = await res.json();
    expect(data.query ?? "").toBe("");
    expect(data.hints).toEqual([]);
  });
});

describe("ai/support API route", () => {
  beforeEach(() => {
    setupCartStorage();
  });
  afterEach(() => {
    teardownCartStorage();
  });

  it("returns order status reply for tracking questions", async () => {
    const { POST } = await import("./support/route");
    const res = await POST(makeReq("http://localhost/api/ai/support", {
      method: "POST",
      body: JSON.stringify({ message: "Where is my order?" }),
    }));
    const data = await res.json();
    expect(data.reply).toContain("in transit");
    expect(data.reply).toContain("482910");
  });

  it("returns refund guidance for refund questions", async () => {
    const { POST } = await import("./support/route");
    const res = await POST(makeReq("http://localhost/api/ai/support", {
      method: "POST",
      body: JSON.stringify({ message: "I want a refund for missing items" }),
    }));
    const data = await res.json();
    expect(data.reply).toContain("Order Accuracy Guarantee");
  });

  it("returns delivery PIN for PIN questions", async () => {
    const { POST } = await import("./support/route");
    const res = await POST(makeReq("http://localhost/api/ai/support", {
      method: "POST",
      body: JSON.stringify({ message: "What is my delivery PIN?" }),
    }));
    const data = await res.json();
    expect(data.reply).toContain("482910");
  });

  it("returns generic reply for unknown questions", async () => {
    const { POST } = await import("./support/route");
    const res = await POST(makeReq("http://localhost/api/ai/support", {
      method: "POST",
      body: JSON.stringify({ message: "Hello, how are you?" }),
    }));
    const data = await res.json();
    expect(data.reply).toContain("human customer support agent");
  });

  it("handles missing message gracefully", async () => {
    const { POST } = await import("./support/route");
    const res = await POST(makeReq("http://localhost/api/ai/support", {
      method: "POST",
      body: JSON.stringify({}),
    }));
    const data = await res.json();
    expect(data.reply).toContain("human customer support agent");
  });
});

describe("health API route", () => {
  it("returns healthy status with store checks", async () => {
    const { GET } = await import("../health/route");
    const res = await GET(makeReq("http://localhost/api/health"));
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.status).toBe("healthy");
    expect(data.checks.merchants.ok).toBe(true);
    expect(data.checks.merchants.count).toBeGreaterThan(0);
    expect(data.checks.couriers.ok).toBe(true);
    expect(data.checks.couriers.count).toBeGreaterThan(0);
    expect(data.checks.orders.ok).toBe(true);
    expect(data.checks.zones.ok).toBe(true);
  });
});
