const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const data = (await res.json().catch(() => ({}))) as T & { message?: string; error?: string };
  if (!res.ok) {
    throw new Error(data.message ?? data.error ?? `Request failed (${res.status})`);
  }
  return data;
}

export interface MobileMerchant {
  id: string;
  slug: string;
  name: string;
  cuisineOrType: string;
  city: string;
  rating: number;
  averagePrepMinutes: number;
  coverImage?: string;
}

export interface MobileOrder {
  id: string;
  reference: string;
  merchantName?: string;
  status: string;
  amountMinor: number;
  currency: string;
  createdAt: string;
}

export const mobileApi = {
  getMe: () => request<{ ok: boolean; user: { id: string; fullName: string; email: string; role: string } }>("/api/auth/me"),
  login: (email: string, password: string) =>
    request<{ ok: boolean; role: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () => request<{ ok: boolean }>("/api/auth/logout", { method: "POST" }),
  listMerchants: () => request<{ ok: boolean; merchants: MobileMerchant[] }>("/api/merchants"),
  listOrders: () => request<{ ok: boolean; orders: MobileOrder[] }>("/api/orders"),
};
