import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { cols, oid, type Role, type User } from "./db";
import { env } from "./env";
import { AppError } from "./errors";

export type UserRole = "guest" | "fan" | "chef" | "courier" | "admin";

export const permissions = [
  "read_public_content",
  "subscribe_to_channel",
  "claim_drop",
  "manage_own_channel",
  "create_drop",
  "view_orders",
  "deliver_orders",
  "manage_platform",
] as const;

export type Permission = (typeof permissions)[number];

export const rolePermissions: Record<UserRole, Permission[]> = {
  guest: ["read_public_content"],
  fan: ["read_public_content", "subscribe_to_channel", "claim_drop"],
  chef: ["read_public_content", "manage_own_channel", "create_drop", "view_orders"],
  courier: ["read_public_content", "view_orders", "deliver_orders"],
  admin: ["read_public_content", "manage_own_channel", "create_drop", "view_orders", "deliver_orders", "manage_platform"],
};

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  name?: string;
  role: UserRole;
  createdAt: string;
};

export const SESSION_COOKIE = "chef4-session";
export const COOKIE = "chef4_session";

function getJwtSecret(): Uint8Array {
  return new TextEncoder().encode(process.env.JWT_SECRET ?? env().AUTH_SECRET);
}

function getSessionCookieCandidates() {
  return [SESSION_COOKIE, COOKIE];
}

export function hasPermission(role: UserRole, permission: string) {
  return rolePermissions[role]?.includes(permission as Permission) ?? false;
}

export function isCHEF4wner(userRole: UserRole, chefId: string, activeChefId: string) {
  return userRole === "admin" || (userRole === "chef" && chefId === activeChefId);
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hashedPassword?: string) {
  if (!hashedPassword) return false;
  return bcrypt.compare(password, hashedPassword);
}

export async function createSessionToken(user: AuthUser) {
  return new SignJWT({
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    name: user.fullName,
    role: user.role,
    createdAt: user.createdAt,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string) {
  const { payload } = await jwtVerify(token, getJwtSecret());
  return payload as AuthUser;
}

export async function setSessionCookie(response: NextResponse, user: AuthUser) {
  const token = await createSessionToken(user);
  for (const name of getSessionCookieCandidates()) {
    response.cookies.set(name, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }
  return response;
}

export async function clearSessionCookie(response: NextResponse) {
  for (const name of getSessionCookieCandidates()) {
    response.cookies.set(name, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }
  return response;
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = getSessionCookieCandidates().map((name) => cookieStore.get(name)?.value).find(Boolean);

  if (!token) {
    return null;
  }

  try {
    return await verifySessionToken(token);
  } catch {
    return null;
  }
}

export async function createSession(user: Pick<User, "_id" | "role" | "name"> & { fullName?: string }) {
  const displayName = user.fullName ?? user.name ?? "";
  const token = await new SignJWT({ role: user.role, fullName: displayName, name: displayName })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user._id.toString())
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());

  const cookieStore = await cookies();
  for (const name of getSessionCookieCandidates()) {
    cookieStore.set(name, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }
}

export async function destroySession() {
  const cookieStore = await cookies();
  for (const name of getSessionCookieCandidates()) {
    cookieStore.delete(name);
  }
}

export async function currentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const token = getSessionCookieCandidates().map((name) => cookieStore.get(name)?.value).find(Boolean);
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    const id = oid(payload.sub ?? "");
    if (!id) return null;
    const { users } = await cols();
    const user = await users.findOne({ _id: id });
    if (!user || user.disabled) return null;
    // Hydrate fullName from JWT claim if not stored on the DB record
    if (!user.fullName) {
      user.fullName = (payload.fullName as string | undefined) ?? (payload.name as string | undefined) ?? user.name ?? "";
    }
    return user;
  } catch {
    return null;
  }
}

export function requireRole(user: User | null, roles?: Role[]): User {
  if (!user) throw new AppError(401, "unauthenticated", "Sign in to continue");
  if (roles && !roles.includes(user.role)) throw new AppError(403, "forbidden", "You do not have access to this");
  return user;
}
