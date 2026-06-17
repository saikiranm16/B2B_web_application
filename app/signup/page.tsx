"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Building2, Eye, EyeOff, Factory, Lock, Mail } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";

type Role = "BUYER" | "SUPPLIER";

const getInitialForm = () => {
  let role: Role = "BUYER";
  let email = "";

  if (typeof window !== "undefined") {
    const searchParams = new URLSearchParams(window.location.search);
    role = searchParams.get("role")?.toUpperCase() === "SUPPLIER" ? "SUPPLIER" : "BUYER";
    email = searchParams.get("email") || "";
  }

  return {
    email,
    password: "",
    confirmPassword: "",
    role,
    entityType: "INDIVIDUAL",
  };
};

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState(getInitialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    if (error) setError("");
  };

  const validateForm = () => {
    if (!form.email.trim()) return "Enter your email address.";
    if (!form.email.includes("@")) return "Enter a valid email address.";
    if (!form.password) return "Create a password.";
    if (form.password.length < 8) return "Use at least 8 characters for your password.";
    if (!/[A-Z]/.test(form.password)) return "Add at least one uppercase letter.";
    if (!/[a-z]/.test(form.password)) return "Add at least one lowercase letter.";
    if (!/[0-9]/.test(form.password)) return "Add at least one number.";
    if (form.password !== form.confirmPassword) return "Both password fields must match.";
    return "";
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    const validationError = validateForm();
    if (validationError) return setError(validationError);

    try {
      setLoading(true);
      await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          email: form.email.trim(),
          password: form.password,
          role: form.role,
          entityType: form.entityType,
        }),
      });

      router.push(`/verify-otp?email=${encodeURIComponent(form.email.trim())}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not create the account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const roleOptions = [
    {
      value: "BUYER" as Role,
      label: "Buyer",
      description: "Post requirements and review bids.",
      icon: Building2,
    },
    {
      value: "SUPPLIER" as Role,
      label: "Supplier",
      description: "List catalogs and respond to demand.",
      icon: Factory,
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[420px_1fr] lg:px-8">
        <section className="hidden lg:block">
          <Link href="/" className="mb-10 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 text-sm font-bold text-white">
              P
            </span>
            <span className="text-xl font-bold">ProcureLink</span>
          </Link>
          <h1 className="text-4xl font-bold text-slate-950">Start with the right workspace.</h1>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Choose your role, verify your email, then complete the buyer or supplier profile fields in the dashboard.
          </p>
          <div className="mt-8 space-y-3">
            {["Email OTP verification", "Role-based dashboard", "Guided profile setup"].map((item) => (
              <div key={item} className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">
                {item}
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-6 flex items-center justify-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 text-sm font-bold text-white">
              P
            </span>
            <span className="text-xl font-bold">ProcureLink</span>
          </div>

          <Card className="border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/80 sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-950">Create account</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Verification is required before dashboard access.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-slate-700">Choose your role</Label>
                <div className="grid gap-3 sm:grid-cols-2">
                  {roleOptions.map((option) => {
                    const Icon = option.icon;
                    const active = form.role === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setForm({ ...form, role: option.value })}
                        className={`rounded-lg border p-4 text-left transition ${
                          active
                            ? "border-blue-500 bg-blue-50 text-blue-800"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        <span className="mt-3 block font-semibold">{option.label}</span>
                        <span className="mt-1 block text-xs leading-5 text-slate-600">{option.description}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="entityType" className="text-sm font-semibold text-slate-700">
                  Entity type
                </Label>
                <select
                  id="entityType"
                  name="entityType"
                  value={form.entityType}
                  onChange={handleChange}
                  className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-3 focus:ring-blue-600/30"
                >
                  <option value="INDIVIDUAL">Individual</option>
                  <option value="SMALL_BUSINESS">Small business</option>
                  <option value="COMPANY">Company</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-semibold text-slate-700">
                  Email address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={handleChange}
                    className="h-11 pl-10"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-semibold text-slate-700">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Create password"
                      value={form.password}
                      onChange={handleChange}
                      className="h-11 pl-10 pr-11"
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      className="absolute right-3 top-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm font-semibold text-slate-700">
                    Confirm password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Repeat password"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      className="h-11 pl-10 pr-11"
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((current) => !current)}
                      className="absolute right-3 top-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <p className="text-xs leading-5 text-slate-500">
                Password must include at least 8 characters, one uppercase letter, one lowercase letter, and one number.
              </p>

              {error ? (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              ) : null}

              <Button type="submit" disabled={loading} className="h-11 w-full text-white">
                {loading ? "Creating account..." : "Create account"}
                {!loading ? <ArrowRight className="h-4 w-4" /> : null}
              </Button>
            </form>

            <div className="mt-6 border-t border-slate-200 pt-6 text-center text-sm text-slate-600">
              Already have an account?{" "}
              <Link href="/signin" className="font-semibold text-blue-700 hover:underline">
                Sign in
              </Link>
            </div>
          </Card>
        </section>
      </div>
    </main>
  );
}
