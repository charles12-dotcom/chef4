"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Logo } from "@/components/logo";
import { send } from "@/components/client";

type Step = "splash" | "login" | "signup" | "role" | "profile" | "verify";
type Role = "chef" | "kitchen" | "fan";

const countries = [
	{ name: "Nigeria", code: "NG", prefix: "+234", flag: "🇳🇬" },
	{ name: "Ghana", code: "GH", prefix: "+233", flag: "🇬🇭" },
	{ name: "Kenya", code: "KE", prefix: "+254", flag: "🇰🇪" },
	{ name: "United Kingdom", code: "GB", prefix: "+44", flag: "🇬🇧" },
	{ name: "United States", code: "US", prefix: "+1", flag: "🇺🇸" },
];

const roles: { id: Role; title: string; description: string; image: string }[] = [
	{ id: "chef", title: "Chef", description: "Share your craft, find opportunities, learn and grow your skills.", image: "/images/chefs/chef-1.jpg" },
	{ id: "kitchen", title: "Restaurant / Kitchen", description: "Manage your team, menu, inventory and operations in one place.", image: "/images/placeholders/merchant.svg" },
	{ id: "fan", title: "Food Lover", description: "Discover amazing chefs, restaurants and recipes near you.", image: "/images/drops/african-cuisine.jpg" },
];

function EyeIcon({ open }: { open: boolean }) {
	return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" />{open ? <path d="m4 4 16 16" /> : null}</svg>;
}

function ArrowIcon() {
	return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h13" /><path d="m13 6 6 6-6 6" /></svg>;
}

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
	return <label className="block"><span className="mb-2 block text-[10px] font-medium uppercase tracking-[0.16em] text-[#716b65]">{label}</span>{children}{hint ? <span className="mt-1 block text-[11px] text-[#a19a92]">{hint}</span> : null}</label>;
}

const inputClass = "w-full rounded-[10px] border border-[#e5ddd5] bg-white px-4 py-3.5 text-[14px] text-[#171412] outline-none transition focus:border-[#d15a2b] focus:ring-2 focus:ring-[#d15a2b]/10";

function PrimaryButton({ children, disabled, onClick, type = "button" }: { children: ReactNode; disabled?: boolean; onClick?: () => void; type?: "button" | "submit" }) {
	return <button type={type} disabled={disabled} onClick={onClick} className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#d15a2b] px-5 py-3.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#b94b23] disabled:cursor-not-allowed disabled:opacity-50">{children}</button>;
}

export default function OnboardingPage() {
	const router = useRouter();
	const [step, setStep] = useState<Step>("splash");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [loginEmail, setLoginEmail] = useState("");
	const [loginPassword, setLoginPassword] = useState("");
	const [showLoginPassword, setShowLoginPassword] = useState(false);
	const [fullName, setFullName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const [countryCode, setCountryCode] = useState("NG");
	const [phone, setPhone] = useState("");
	const [terms, setTerms] = useState(false);
	const [role, setRole] = useState<Role>("chef");
	const [displayName, setDisplayName] = useState("");
	const [bio, setBio] = useState("");
	const [specialties, setSpecialties] = useState<string[]>([]);
	const [idFile, setIdFile] = useState<File | null>(null);
	const [credentialFile, setCredentialFile] = useState<File | null>(null);

	const country = useMemo(() => countries.find((item) => item.code === countryCode) ?? countries[0], [countryCode]);
	const isChefPath = role !== "fan";
	const progressStep = step === "role" ? 1 : step === "profile" ? 2 : step === "verify" ? 3 : 0;

	useEffect(() => {
		if (step !== "splash") return;
		const timer = window.setTimeout(() => setStep("login"), 1800);
		return () => window.clearTimeout(timer);
	}, [step]);

	function clearError() {
		if (error) setError("");
	}

	async function submitLogin(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		clearError();
		setBusy(true);
		try {
			await send("/api/auth/login", "POST", { email: loginEmail, password: loginPassword });
			router.push("/dashboard");
		} catch (caught) {
			setError(caught instanceof Error ? caught.message : "We could not sign you in.");
		} finally {
			setBusy(false);
		}
	}

	async function submitSignup(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		clearError();
		if (password !== confirmPassword) {
			setError("Passwords do not match.");
			return;
		}
		if (!terms) {
			setError("Please agree to the Terms of Service and Privacy Policy.");
			return;
		}
		setBusy(true);
		try {
			await send("/api/auth/signup", "POST", { fullName, name: fullName, email, password, role: "fan", country: country.code, phone });
			setStep("role");
		} catch (caught) {
			setError(caught instanceof Error ? caught.message : "We could not create your account.");
		} finally {
			setBusy(false);
		}
	}

	async function continueRole() {
		clearError();
		if (role === "fan") {
			router.push("/dashboard");
			return;
		}
		setStep("profile");
	}

	async function continueProfile() {
		if (!displayName.trim() || !bio.trim()) {
			setError("Add your display name and a short bio to continue.");
			return;
		}
		setError("");
		setStep("verify");
	}

	async function finishVerification() {
		setBusy(true);
		setError("");
		try {
			router.push("/dashboard");
		} catch {
			setError("We could not finish onboarding. Please try again.");
		} finally {
			setBusy(false);
		}
	}

	function goBack() {
		if (step === "login") setStep("splash");
		if (step === "signup") setStep("login");
		if (step === "role") setStep("signup");
		if (step === "profile") setStep("role");
		if (step === "verify") setStep("profile");
		clearError();
	}

	if (step === "splash") {
		return <main className="min-h-screen bg-[#11100f] text-white"><section className="relative mx-auto min-h-screen max-w-[430px] overflow-hidden"><Image src="/images/hero/hero-meal.jpg" alt="A plated meal" fill sizes="(max-width: 430px) 100vw, 430px" className="object-cover opacity-65" priority /><div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,11,10,.25),rgba(12,11,10,.25)_40%,rgba(12,11,10,.92))]" /><div className="relative z-10 flex min-h-screen flex-col items-center justify-between px-7 pb-14 pt-20"><div className="flex flex-col items-center"><Logo size={38} textClassName="text-white" /><div className="mt-2 text-[8px] tracking-[0.3em] text-[#f2c6b2]">COOK · CREATE · CONNECT</div></div><div className="w-full"><h1 className="font-serif text-[40px] font-normal leading-[0.98] tracking-[-0.04em]">Good food starts <span className="text-[#d15a2b]">here.</span></h1><div className="mt-10"><div className="mb-2 text-[10px] uppercase tracking-[0.18em] text-white/70">Setting up your kitchen...</div><div className="h-1 overflow-hidden rounded-full bg-white/20"><div className="h-full w-3/4 animate-pulse rounded-full bg-[#d15a2b]" /></div></div></div></div></section></main>;
	}

	const progress = step === "role" || step === "profile" || step === "verify";
	return <main className="min-h-screen bg-[#f3efe8] px-4 py-6 text-[#171412] sm:py-10"><section className="mx-auto min-h-[720px] w-full max-w-[430px] overflow-hidden rounded-[30px] border border-[#e5ddd5] bg-[#f7f3ee] shadow-[0_26px_70px_rgba(45,31,21,.12)]"><header className="flex items-center justify-between px-6 pb-5 pt-7"><button aria-label="Go back" onClick={goBack} className="text-[22px] leading-none text-[#171412]">‹</button><Logo size={30} /><div className="w-6" /></header>{progress ? <div className="flex gap-1.5 px-6 pb-2"><div className={`h-1 flex-1 rounded-full ${progressStep >= 1 ? "bg-[#d15a2b]" : "bg-[#dfd6cd]"}`} /><div className={`h-1 flex-1 rounded-full ${progressStep >= 2 ? "bg-[#d15a2b]" : "bg-[#dfd6cd]"}`} /><div className={`h-1 flex-1 rounded-full ${progressStep >= 3 ? "bg-[#d15a2b]" : "bg-[#dfd6cd]"}`} /></div> : null}<div className="px-6 pb-8 pt-5">
		{step === "login" ? <form onSubmit={submitLogin}><h1 className="font-serif text-[34px] leading-[1.05] tracking-[-0.04em]">Welcome back, chef</h1><p className="mt-3 text-[14px] text-[#655f5a]">Great food. Greater community.</p><div className="mt-8 grid grid-cols-2 gap-3"><button type="button" className="rounded-[10px] border border-[#e5ddd5] bg-white px-3 py-3 text-[12px] font-medium">G&nbsp; Google</button><button type="button" className="rounded-[10px] border border-[#e5ddd5] bg-white px-3 py-3 text-[12px] font-medium">&nbsp; Apple</button></div><div className="my-6 flex items-center gap-3"><span className="h-px flex-1 bg-[#e5ddd5]" /><span className="text-[9px] uppercase tracking-[.18em] text-[#817a73]">or email</span><span className="h-px flex-1 bg-[#e5ddd5]" /></div><div className="space-y-4"><Field label="Email address"><input className={inputClass} type="email" value={loginEmail} onChange={(e) => { setLoginEmail(e.target.value); clearError(); }} placeholder="chef@example.com" required /></Field><Field label="Password"><div className="relative"><input className={`${inputClass} pr-11`} type={showLoginPassword ? "text" : "password"} value={loginPassword} onChange={(e) => { setLoginPassword(e.target.value); clearError(); }} placeholder="Your password" required /><button type="button" aria-label="Show password" onClick={() => setShowLoginPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#716b65]"><EyeIcon open={showLoginPassword} /></button></div></Field></div>{error ? <p role="alert" className="mt-4 text-[12px] text-[#b42318]">{error}</p> : null}<div className="mt-8"><PrimaryButton type="submit" disabled={busy}>{busy ? "Signing in..." : <>Continue <ArrowIcon /></>}</PrimaryButton></div><p className="mt-5 text-center text-[12px] text-[#655f5a]">Don&apos;t have an account? <button type="button" onClick={() => { setStep("signup"); clearError(); }} className="text-[#d15a2b]">Sign up</button></p></form> : null}
		{step === "signup" ? <form onSubmit={submitSignup}><h1 className="font-serif text-[34px] leading-[1.05] tracking-[-0.04em]">Create your account</h1><p className="mt-3 text-[14px] text-[#655f5a]">Join a global community of chefs and food lovers.</p><div className="mt-7 space-y-4"><Field label="Full name"><input className={inputClass} value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" required minLength={2} /></Field><Field label="Email address"><input className={inputClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required /></Field><div className="grid grid-cols-[.95fr_1.3fr] gap-3"><Field label="Country"><select className={inputClass} value={countryCode} onChange={(e) => setCountryCode(e.target.value)}>{countries.map((item) => <option key={item.code} value={item.code}>{item.flag} {item.name}</option>)}</select></Field><Field label="Phone number" hint={country.prefix}><input className={inputClass} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="801 234 5678" required /></Field></div><Field label="Password"><div className="relative"><input className={`${inputClass} pr-11`} type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 10 characters" required minLength={10} /><button type="button" aria-label="Show password" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#716b65]"><EyeIcon open={showPassword} /></button></div></Field><Field label="Confirm password"><div className="relative"><input className={`${inputClass} pr-11`} type={showConfirmPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter password" required /><button type="button" aria-label="Show confirm password" onClick={() => setShowConfirmPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#716b65]"><EyeIcon open={showConfirmPassword} /></button></div></Field><label className="flex items-start gap-2 text-[11px] leading-[1.45] text-[#655f5a]"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-0.5 accent-[#d15a2b]" /> <span>I agree to the <a href="#terms" className="text-[#d15a2b]">Terms of Service</a> and <a href="#privacy" className="text-[#d15a2b]">Privacy Policy</a>.</span></label></div>{error ? <p role="alert" className="mt-4 text-[12px] text-[#b42318]">{error}</p> : null}<div className="mt-7"><PrimaryButton type="submit" disabled={busy}>{busy ? "Creating account..." : <>Create account <ArrowIcon /></>}</PrimaryButton></div></form> : null}
		{step === "role" ? <div><h1 className="font-serif text-[32px] leading-[1.05] tracking-[-0.04em]">How will you use CHEF4?</h1><p className="mt-3 text-[14px] text-[#655f5a]">Choose the option that best describes you.</p><div className="mt-7 space-y-3">{roles.map((item) => <button key={item.id} type="button" onClick={() => setRole(item.id)} className={`flex w-full items-center gap-3 rounded-[14px] border p-3 text-left transition ${role === item.id ? "border-[#d15a2b] bg-[#fffaf6]" : "border-[#e5ddd5] bg-white"}`}><Image src={item.image} alt="" width={58} height={58} className="h-[58px] w-[58px] rounded-[10px] object-cover" /><span className="min-w-0 flex-1"><span className="block text-[14px] font-semibold">{item.title}</span><span className="mt-1 block text-[11px] leading-[1.4] text-[#655f5a]">{item.description}</span></span><span className={`flex h-5 w-5 items-center justify-center rounded-full border text-[11px] ${role === item.id ? "border-[#d15a2b] bg-[#d15a2b] text-white" : "border-[#d8d0c8] text-transparent"}`}>✓</span></button>)}</div><div className="mt-8"><PrimaryButton onClick={continueRole}>Continue <ArrowIcon /></PrimaryButton></div></div> : null}
		{step === "profile" ? <div><h1 className="font-serif text-[32px] leading-[1.05] tracking-[-0.04em]">Tell us about you, chef</h1><p className="mt-3 text-[14px] text-[#655f5a]">Build your profile and get discovered.</p><div className="mt-6 flex justify-center"><div className="relative h-20 w-20 overflow-hidden rounded-full border-4 border-white shadow"><Image src="/images/chefs/chef-1.jpg" alt="Chef profile" fill sizes="80px" className="object-cover" /></div></div><div className="mt-6 space-y-4"><Field label={role === "kitchen" ? "Restaurant / Kitchen name" : "Display name"}><input className={inputClass} value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder={role === "kitchen" ? "Your kitchen name" : "Your chef name"} required /></Field><Field label="Short bio" hint={`${bio.length}/200`}><textarea className={`${inputClass} resize-none`} rows={4} maxLength={200} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell diners what makes your kitchen special." required /></Field><div><div className="mb-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#716b65]">Specialties · choose up to 3</div><div className="flex flex-wrap gap-2">{["African cuisine", "Pastry", "Grill", "Seafood", "Vegan", "Fusion"].map((item) => { const selected = specialties.includes(item); return <button key={item} type="button" onClick={() => setSpecialties((current) => selected ? current.filter((value) => value !== item) : current.length < 3 ? [...current, item] : current)} className={`rounded-full px-3 py-1.5 text-[11px] ${selected ? "bg-[#2f6b3f] text-white" : "border border-[#e5ddd5] bg-white text-[#655f5a]"}`}>{item}{selected ? " ✓" : ""}</button>; })}</div></div></div>{error ? <p role="alert" className="mt-4 text-[12px] text-[#b42318]">{error}</p> : null}<div className="mt-7"><PrimaryButton onClick={continueProfile}>Build my profile <ArrowIcon /></PrimaryButton></div></div> : null}
		{step === "verify" ? <div><h1 className="font-serif text-[32px] leading-[1.05] tracking-[-0.04em]">Build trust in the kitchen</h1><p className="mt-3 text-[14px] text-[#655f5a]">Verify your identity and credentials to get a trusted chef badge.</p><div className="mt-7 space-y-3"><Field label="Government ID"><input type="file" accept="image/*,.pdf" onChange={(e) => setIdFile(e.target.files?.[0] ?? null)} className="block w-full rounded-[10px] border border-[#e5ddd5] bg-white px-3 py-3 text-[12px]" />{idFile ? <span className="mt-1 block text-[11px] text-[#2f6b3f]">{idFile.name}</span> : null}</Field><Field label="Professional credential"><input type="file" accept="image/*,.pdf" onChange={(e) => setCredentialFile(e.target.files?.[0] ?? null)} className="block w-full rounded-[10px] border border-[#e5ddd5] bg-white px-3 py-3 text-[12px]" />{credentialFile ? <span className="mt-1 block text-[11px] text-[#2f6b3f]">{credentialFile.name}</span> : null}</Field></div>{error ? <p role="alert" className="mt-4 text-[12px] text-[#b42318]">{error}</p> : null}<div className="mt-8"><PrimaryButton onClick={finishVerification} disabled={busy}>{busy ? "Finishing..." : <>Verify profile <ArrowIcon /></>}</PrimaryButton><button type="button" onClick={() => router.push("/dashboard")} className="mt-3 w-full rounded-[10px] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#655f5a] hover:bg-white">Do this later</button></div></div> : null}
	</div></section></main>;
}
