import { z } from "zod";
import { publicApi, readJson } from "@/lib/api";
import { createSession, destroySession, hashPassword, verifyPassword } from "@/lib/auth";
import { cols, isDuplicateKey, ObjectId } from "@/lib/db";
import { AppError, notFound } from "@/lib/errors";
import { rateLimit } from "@/lib/rate-limit";

const email = z.string().trim().toLowerCase().email().max(200);
const signup = z.object({
  email,
  password: z.string().min(10, "Use at least 10 characters").max(128),
  fullName: z.string().trim().min(2).max(80).optional(),
  name: z.string().trim().min(2).max(80).optional(),
  role: z.enum(["fan", "chef"]).default("fan"),
  country: z.string().trim().length(2).transform((s) => s.toUpperCase()).optional().default("NG"),
}).refine((value) => Boolean(value.fullName ?? value.name), {
  message: "Name is required",
  path: ["fullName"],
});
const login = z.object({ email, password: z.string().min(1).max(128) });

export const POST = publicApi({ limit: { max: 15, windowSec: 60 } }, async ({ req, params, ip }) => {
  const { users } = await cols();
  switch (params.action) {
    case "signup": {
      const b = await readJson(req, signup);
      const fullName = b.fullName ?? b.name ?? "";
      const user = { _id: new ObjectId(), email: b.email, name: fullName, fullName, role: b.role, country: b.country, passwordHash: await hashPassword(b.password), createdAt: new Date() };
      try {
        await users.insertOne(user);
      } catch (e) {
        if (isDuplicateKey(e)) throw new AppError(409, "email_taken", "That email already has an account. Sign in instead");
        throw e;
      }
      await createSession(user);
      return { ok: true, role: user.role };
    }
    case "login": {
      const b = await readJson(req, login);
      // Slow down password guessing per account + IP, on top of the route limit
      const rl = await rateLimit("login", `${ip}:${b.email}`, 5, 300);
      if (!rl.ok) throw new AppError(429, "rate_limited", "Too many attempts. Try again in a few minutes");
      const user = await users.findOne({ email: b.email });
      const ok = await verifyPassword(b.password, user?.passwordHash);
      if (!user || !ok || user.disabled) throw new AppError(401, "bad_credentials", "Email or password is incorrect");
      await createSession(user);
      return { ok: true, role: user.role };
    }
    case "logout":
      await destroySession();
      return { ok: true };
    default:
      throw notFound();
  }
});
