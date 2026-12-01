"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { send, useAction } from "./client";
import { Checkbox } from "./ui/checkbox";
import { Button } from "./ui/button";

const countries = [
  { code: "NG", name: "Nigeria" },
  { code: "GH", name: "Ghana" },
  { code: "KE", name: "Kenya" },
  { code: "ZA", name: "South Africa" },
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "CA", name: "Canada" },
];

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLSelectElement> {
  label: string;
  icon?: React.ReactNode;
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

function Field({ label, icon, className, children, ...props }: FieldProps & { children?: React.ReactNode }) {
  const isSelect = children !== undefined;
  return (
    <div className="mb-4">
      <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
            {icon}
          </span>
        )}
        {isSelect ? (
          <div
            className={cn(
              "w-full rounded-xl border border-border bg-white px-4 py-3.5 text-[15px] text-foreground outline-none transition-all focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/20",
              icon ? "pl-12" : "",
              className,
            )}
          >
            {children}
          </div>
        ) : (
          <input
            className={cn(
              "w-full rounded-xl border border-border bg-white px-4 py-3.5 text-[15px] text-foreground outline-none transition-all placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-ring/20",
              icon ? "pl-12" : "",
              className,
            )}
            {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
          />
        )}
      </div>
    </div>
  );
}

const Msg = ({ error, done }: { error: string; done: string }) => (
  <>
    {error && (
      <p className="mt-3 text-sm text-red-600" role="alert">
        {error}
      </p>
    )}
    {done && <p className="mt-3 text-sm text-green-700">{done}</p>}
  </>
);

const val = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export function AuthForm({ mode, defaultRole }: { mode: "login" | "signup"; defaultRole: string }) {
  const { busy, error, run, router } = useAction();
  const isSignup = mode === "signup";
  const [showPassword, setShowPassword] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const password = val(f, "password");

    const payload = isSignup
      ? {
          email: val(f, "email"),
          password,
          fullName: val(f, "fullName"),
          name: val(f, "fullName"),
          role: val(f, "role") || defaultRole || "fan",
          country: (val(f, "country") || "NG").toUpperCase(),
          phone: val(f, "phone"),
        }
      : {
          email: val(f, "email"),
          password,
        };

    run(
      async () => {
        await send(`/api/auth/${mode}`, "POST", payload);
        router.push(isSignup ? "/onboarding" : "/dashboard");
      },
      { refresh: false },
    );
  };

  return (
    <form onSubmit={submit} className="w-full">
      {isSignup && (
        <>
          <Field
            label="Full name"
            name="fullName"
            placeholder="e.g. John Doe"
            autoComplete="name"
            required
            icon={<UserIcon />}
          />

          <Field
            label="Email address"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            icon={<MailIcon />}
          />

          <div className="mb-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Country
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                <MapPinIcon />
              </span>
              <select
                name="country"
                defaultValue="NG"
                required
                className="w-full appearance-none rounded-xl border border-border bg-white py-3.5 pl-12 pr-10 text-[15px] text-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-ring/20"
              >
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                <ChevronDownIcon />
              </span>
            </div>
          </div>

          <Field
            label="Phone number"
            name="phone"
            type="tel"
            placeholder="+234 801 234 5678"
            autoComplete="tel"
            icon={<PhoneIcon />}
          />

          <input type="hidden" name="role" value={defaultRole || "fan"} />
        </>
      )}

      {!isSignup && (
        <Field
          label="Email address"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
          icon={<MailIcon />}
        />
      )}

      <div className="mb-4">
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          Password
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
            <LockIcon />
          </span>
          <input
            name="password"
            type={showPassword ? "text" : "password"}
            required
            minLength={isSignup ? 8 : 1}
            autoComplete={isSignup ? "new-password" : "current-password"}
            placeholder={isSignup ? "Create a strong password" : "Your password"}
            className="w-full rounded-xl border border-border bg-white py-3.5 pl-12 pr-12 text-[15px] text-foreground outline-none transition-all placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-ring/20"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        </div>
      </div>

      {isSignup && (
        <div className="mb-6">
          <Checkbox
            name="terms"
            required
            label={
              <>
                I agree to the{" "}
                <Link href="#" className="text-primary underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="#" className="text-primary underline">
                  Privacy Policy
                </Link>
              </>
            }
          />
        </div>
      )}

      {!isSignup && (
        <div className="mb-6 text-right">
          <Link href="#" className="text-sm font-medium text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
      )}

      <Button
        type="submit"
        disabled={busy}
        size="lg"
        className="w-full rounded-full bg-primary hover:bg-primary/90 text-primary-foreground"
      >
        {busy ? "Please wait..." : isSignup ? "Create account" : "Continue"}
      </Button>

      <Msg error={error} done="" />
    </form>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  );
}
