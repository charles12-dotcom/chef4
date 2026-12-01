"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Nav from "@/components/nav";
import Footer from "@/components/footer";
import BottomNavWrapper from "@/components/BottomNavWrapper";
import { Button } from "@/components/ui/button";
import { csrfHeaders } from "@/lib/csrf";
import {
  User,
  ShieldCheck,
  Sparkles,
  MapPin,
  Bell,
  ChevronRight,
  Store,
  Bike,
  ShoppingBag,
  LogOut,
  Plus,
  Trash2,
  CheckCircle2,
} from "lucide-react";

interface SavedAddress {
  id: string;
  label: "Home" | "Work" | "Other";
  street: string;
  city: string;
  notes?: string;
  isDefault?: boolean;
}

interface ProfileUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  role: string;
  country: string;
  isCHEF4PlusMember?: boolean;
  savedAddresses: SavedAddress[];
  orderCount: number;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState<"Home" | "Work" | "Other">("Home");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrCity, setAddrCity] = useState("Lagos");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadProfile = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (res.ok && data.ok && data.user) {
        setUser(data.user);
        setFullName(data.user.fullName ?? "");
        setPhone(data.user.phone ?? "");
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...csrfHeaders() },
        body: JSON.stringify({ fullName, phone }),
      });
      if (res.ok) {
        setEditing(false);
        setStatusMsg("Profile updated");
        await loadProfile();
        setTimeout(() => setStatusMsg(null), 2500);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (addrStreet.trim().length < 5) return;
    setSaving(true);
    try {
      const res = await fetch("/api/profile/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...csrfHeaders() },
        body: JSON.stringify({
          label: addrLabel,
          street: addrStreet.trim(),
          city: addrCity.trim() || "Lagos",
          isDefault: (user?.savedAddresses.length ?? 0) === 0,
        }),
      });
      if (res.ok) {
        setAddrStreet("");
        setShowAddressForm(false);
        await loadProfile();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefaultAddress = async (id: string) => {
    const res = await fetch("/api/profile/addresses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...csrfHeaders() },
      body: JSON.stringify({ id, isDefault: true }),
    });
    if (res.ok) await loadProfile();
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/profile/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { ...csrfHeaders() },
    });
    if (res.ok) await loadProfile();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST", headers: { ...csrfHeaders() } });
    setUser(null);
    router.refresh();
  };

  const initials = (user?.fullName || user?.email || "C4")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  const defaultAddr = user?.savedAddresses.find((a) => a.isDefault) ?? user?.savedAddresses[0];

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#292725] flex flex-col font-sans pb-20 md:pb-0">
      <Nav cartCount={0} />

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-8 w-full">
        {statusMsg && (
          <div className="mb-4 bg-[#293D32] text-white px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#E86F45]" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-white rounded-3xl border border-[#E8E0D5] p-6 sm:p-8 shadow-xs mb-6">
          {loading ? (
            <div className="py-6 text-center text-xs text-[#77736D]">Loading account...</div>
          ) : user ? (
            <>
              <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
                <div className="w-20 h-20 rounded-full bg-[#F1E9DF] border-2 border-[#E86F45] flex items-center justify-center text-2xl font-bold text-[#E86F45]">
                  {initials || "C4"}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h1 className="text-xl font-bold text-[#292725]">
                      {user.fullName || "CHEF4 Member"}
                    </h1>
                    {user.isCHEF4PlusMember && (
                      <span className="inline-flex items-center gap-1 bg-[#293D32] text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                        <Sparkles className="w-3 h-3 text-[#E86F45]" />
                        CHEF4 Plus Member
                      </span>
                    )}
                    <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#F1E9DF] text-[#292725]">
                      {user.role}
                    </span>
                  </div>
                  <p className="text-xs text-[#77736D] mt-0.5">
                    {user.email}
                    {user.phone ? ` · ${user.phone}` : ""}
                  </p>
                  <div className="flex items-center justify-center sm:justify-start gap-4 mt-3 text-xs text-[#77736D]">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#E86F45]" />
                      {defaultAddr ? `${defaultAddr.street}, ${defaultAddr.city}` : "No saved address"}
                    </span>
                    <span>&middot;</span>
                    <span>{user.orderCount} orders</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditing((v) => !v)}
                    className="rounded-xl text-xs"
                  >
                    {editing ? "Cancel" : "Edit Profile"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    className="rounded-xl text-xs text-[#77736D]"
                    aria-label="Sign out"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {editing && (
                <form
                  onSubmit={handleSaveProfile}
                  className="mt-6 pt-5 border-t border-[#E8E0D5] grid grid-cols-1 sm:grid-cols-3 gap-3"
                >
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full name"
                    required
                    className="bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl px-3 py-2 text-xs text-[#292725] outline-none focus:border-[#E86F45]"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone number"
                    className="bg-[#FFF9F0] border border-[#E8E0D5] rounded-xl px-3 py-2 text-xs text-[#292725] outline-none focus:border-[#E86F45]"
                  />
                  <Button type="submit" variant="coral" size="sm" disabled={saving} className="rounded-xl text-xs">
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                </form>
              )}
            </>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-[#F1E9DF] flex items-center justify-center text-[#E86F45]">
                  <User className="w-7 h-7" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-[#292725]">Sign in to your CHEF4 account</h1>
                  <p className="text-xs text-[#77736D] mt-0.5">
                    Manage saved delivery addresses, track live orders, and access CHEF4 Plus.
                  </p>
                </div>
              </div>
              <Link href="/auth">
                <Button variant="coral" size="sm" className="rounded-xl text-xs font-bold">
                  Sign In / Register
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Saved Addresses */}
        {user && (
          <div className="bg-white rounded-3xl border border-[#E8E0D5] p-5 sm:p-6 shadow-xs mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-bold text-[#77736D] uppercase tracking-wider">
                Saved Delivery Addresses
              </h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAddressForm((v) => !v)}
                className="rounded-xl text-xs"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add Address
              </Button>
            </div>

            {showAddressForm && (
              <form
                onSubmit={handleAddAddress}
                className="mb-4 p-4 rounded-2xl bg-[#FFF9F0] border border-[#E8E0D5] grid grid-cols-1 sm:grid-cols-4 gap-2.5"
              >
                <select
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value as "Home" | "Work" | "Other")}
                  className="bg-white border border-[#E8E0D5] rounded-xl px-3 py-2 text-xs text-[#292725]"
                >
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </select>
                <input
                  type="text"
                  value={addrStreet}
                  onChange={(e) => setAddrStreet(e.target.value)}
                  placeholder="Street address"
                  required
                  className="sm:col-span-2 bg-white border border-[#E8E0D5] rounded-xl px-3 py-2 text-xs text-[#292725]"
                />
                <input
                  type="text"
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  placeholder="City"
                  required
                  className="bg-white border border-[#E8E0D5] rounded-xl px-3 py-2 text-xs text-[#292725]"
                />
                <div className="sm:col-span-4 flex justify-end">
                  <Button type="submit" variant="coral" size="sm" disabled={saving} className="rounded-xl text-xs">
                    Save Address
                  </Button>
                </div>
              </form>
            )}

            {user.savedAddresses.length === 0 ? (
              <p className="text-xs text-[#77736D]">No saved addresses yet.</p>
            ) : (
              <div className="space-y-2.5">
                {user.savedAddresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FFF9F0] border border-[#E8E0D5] text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2 font-bold text-[#292725]">
                        <span>{addr.label}</span>
                        {addr.isDefault && (
                          <span className="text-[10px] bg-[#293D32] text-white px-2 py-0.5 rounded-full">
                            Default
                          </span>
                        )}
                      </div>
                      <div className="text-[#77736D] mt-0.5">
                        {addr.street}, {addr.city}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => handleSetDefaultAddress(addr.id)}
                          className="text-[11px] font-semibold text-[#E86F45] hover:underline"
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="p-1.5 text-[#77736D] hover:text-red-600"
                        aria-label="Delete address"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Quick Portals & Switchers */}
        <div className="bg-white rounded-3xl border border-[#E8E0D5] p-5 shadow-xs mb-6">
          <h2 className="text-xs font-bold text-[#77736D] uppercase tracking-wider mb-3 px-2">CHEF4 Ecosystem Portals</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link
              href="/merchant"
              className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#FFF9F0] border border-[#E8E0D5] hover:border-[#E86F45] transition-colors"
            >
              <div className="w-9 h-9 rounded-xl bg-[#293D32] text-white flex items-center justify-center shrink-0">
                <Store className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#292725]">Chef / Merchant Portal</div>
                <div className="text-[11px] text-[#77736D]">Kitchen &amp; Menu</div>
              </div>
            </Link>

            <Link
              href="/courier"
              className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#FFF9F0] border border-[#E8E0D5] hover:border-[#E86F45] transition-colors"
            >
              <div className="w-9 h-9 rounded-xl bg-[#E86F45] text-white flex items-center justify-center shrink-0">
                <Bike className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#292725]">Courier Dispatch</div>
                <div className="text-[11px] text-[#77736D]">Deliver &amp; Earn</div>
              </div>
            </Link>

            <Link
              href="/admin"
              className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#FFF9F0] border border-[#E8E0D5] hover:border-[#E86F45] transition-colors"
            >
              <div className="w-9 h-9 rounded-xl bg-[#293D32] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#292725]">Operations &amp; Admin</div>
                <div className="text-[11px] text-[#77736D]">Control Hub</div>
              </div>
            </Link>
          </div>
        </div>

        {/* Account Menu */}
        <div className="bg-white rounded-3xl border border-[#E8E0D5] divide-y divide-[#E8E0D5] shadow-xs overflow-hidden mb-8">
          <Link href="/orders" className="flex items-center justify-between p-4 hover:bg-[#FFF9F0] transition-colors">
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-4 h-4 text-[#E86F45]" />
              <span className="text-sm font-medium text-[#292725]">Order History &amp; Receipts</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#77736D]" />
          </Link>

          <Link href="/favourites" className="flex items-center justify-between p-4 hover:bg-[#FFF9F0] transition-colors">
            <div className="flex items-center gap-3">
              <Sparkles className="w-4 h-4 text-[#E86F45]" />
              <span className="text-sm font-medium text-[#292725]">Saved Favourites &amp; Chefs</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#77736D]" />
          </Link>

          <Link href="/plus" className="flex items-center justify-between p-4 hover:bg-[#FFF9F0] transition-colors">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 text-[#293D32]" />
              <span className="text-sm font-medium text-[#292725]">CHEF4 Plus Membership Benefits</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#77736D]" />
          </Link>

          <Link href="/support" className="flex items-center justify-between p-4 hover:bg-[#FFF9F0] transition-colors">
            <div className="flex items-center gap-3">
              <Bell className="w-4 h-4 text-[#77736D]" />
              <span className="text-sm font-medium text-[#292725]">Help &amp; Customer Support</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#77736D]" />
          </Link>
        </div>
      </main>

      <Footer />

      <BottomNavWrapper />
    </div>
  );
}
