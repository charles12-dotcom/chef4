import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import * as Location from "expo-location";
import { mobileApi, type MobileMerchant, type MobileOrder } from "./src/api/client";

type Tab = "explore" | "orders" | "courier" | "profile";

export default function App() {
  const [tab, setTab] = useState<Tab>("explore");
  const [merchants, setMerchants] = useState<MobileMerchant[]>([]);
  const [orders, setOrders] = useState<MobileOrder[]>([]);
  const [user, setUser] = useState<{ fullName: string; email: string; role: string } | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [locationLabel, setLocationLabel] = useState("Location permission pending");

  useEffect(() => {
    Location.requestForegroundPermissionsAsync()
      .then(({ status }) => {
        setLocationLabel(status === "granted" ? "GPS active" : "Location permission denied");
      })
      .catch(() => setLocationLabel("Location unavailable"));

    mobileApi
      .listMerchants()
      .then((res) => setMerchants(res.merchants ?? []))
      .catch(() => setMerchants([]));

    mobileApi
      .getMe()
      .then((res) => setUser(res.user))
      .catch(() => setUser(null));
  }, []);

  useEffect(() => {
    if (tab === "orders" && user) {
      mobileApi
        .listOrders()
        .then((res) => setOrders(res.orders ?? []))
        .catch(() => setOrders([]));
    }
  }, [tab, user]);

  const handleLogin = async () => {
    try {
      setStatusMsg(null);
      await mobileApi.login(email.trim(), password);
      const me = await mobileApi.getMe();
      setUser(me.user);
      setPassword("");
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Sign in failed");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.brand}>CHEF4</Text>
        <Text style={styles.locationPill}>{locationLabel}</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
        {tab === "explore" && (
          <View>
            <Text style={styles.heading}>Verified Kitchens</Text>
            {merchants.length === 0 ? (
              <Text style={styles.muted}>Connect EXPO_PUBLIC_API_URL to load live kitchens.</Text>
            ) : (
              merchants.map((m) => (
                <View key={m.id} style={styles.card}>
                  <Text style={styles.cardTitle}>{m.name}</Text>
                  <Text style={styles.muted}>
                    {m.cuisineOrType} • {m.city} • {m.averagePrepMinutes} min
                  </Text>
                </View>
              ))
            )}
          </View>
        )}

        {tab === "orders" && (
          <View>
            <Text style={styles.heading}>Your Orders</Text>
            {!user ? (
              <Text style={styles.muted}>Sign in on the Profile tab to view live orders.</Text>
            ) : orders.length === 0 ? (
              <Text style={styles.muted}>No orders yet.</Text>
            ) : (
              orders.map((o) => (
                <View key={o.id} style={styles.card}>
                  <Text style={styles.cardTitle}>{o.merchantName ?? "CHEF4 Kitchen"}</Text>
                  <Text style={styles.muted}>
                    {o.reference} • {o.status.replace(/_/g, " ")} • ₦{Math.round(o.amountMinor / 100)}
                  </Text>
                </View>
              ))
            )}
          </View>
        )}

        {tab === "courier" && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Courier Dispatch Mode</Text>
            <Text style={styles.muted}>
              Accept verified kitchen pickups and confirm 6-digit customer handoff PINs.
            </Text>
          </View>
        )}

        {tab === "profile" && (
          <View style={styles.card}>
            {user ? (
              <>
                <Text style={styles.cardTitle}>{user.fullName}</Text>
                <Text style={styles.muted}>{user.email} ({user.role})</Text>
                <TouchableOpacity
                  style={styles.button}
                  onPress={async () => {
                    await mobileApi.logout();
                    setUser(null);
                  }}
                >
                  <Text style={styles.buttonText}>Sign Out</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.cardTitle}>Sign in to CHEF4</Text>
                {statusMsg ? <Text style={styles.error}>{statusMsg}</Text> : null}
                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity style={styles.button} onPress={handleLogin}>
                  <Text style={styles.buttonText}>Sign In</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}
      </ScrollView>

      <View style={styles.tabBar}>
        {(["explore", "orders", "courier", "profile"] as Tab[]).map((t) => (
          <TouchableOpacity key={t} style={styles.tabItem} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF9F0" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E8E0D5",
    backgroundColor: "#FFFFFF",
  },
  brand: { fontSize: 20, fontWeight: "900", color: "#293D32" },
  locationPill: { fontSize: 12, color: "#77736D", fontWeight: "600" },
  content: { flex: 1 },
  contentInner: { padding: 16, gap: 12 },
  heading: { fontSize: 20, fontWeight: "800", color: "#292725", marginBottom: 8 },
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8E0D5",
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#292725" },
  muted: { fontSize: 13, color: "#77736D", marginTop: 4 },
  error: { fontSize: 12, color: "#C2410C", marginTop: 6 },
  input: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#E8E0D5",
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#FFF9F0",
  },
  button: {
    marginTop: 14,
    backgroundColor: "#E86F45",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  buttonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#E8E0D5",
    backgroundColor: "#FFFFFF",
    paddingVertical: 10,
  },
  tabItem: { flex: 1, alignItems: "center", paddingVertical: 6 },
  tabText: { fontSize: 12, fontWeight: "600", color: "#77736D" },
  tabTextActive: { color: "#E86F45", fontWeight: "800" },
});
