"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [applicationId, setApplicationId] = useState("");
  const [password, setPassword] = useState("");

  // Detect login type from filled fields
  const loginMode: "client" | "admin" | null =
    password.trim()
      ? "admin"
      : applicationId.trim()
      ? "client"
      : null;

  const modeHint =
    loginMode === "admin"
      ? "Signing in as staff / consultant"
      : loginMode === "client"
      ? "Signing in as client"
      : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    if (!applicationId.trim() && !password.trim()) {
      setError("Enter your Application ID (clients) or Password (staff).");
      return;
    }

    setLoading(true);
    try {
      if (password.trim()) {
        // Admin / Consultant login
        const res = await signIn("credentials", {
          email: email.trim(),
          password,
          redirect: false,
        });
        if (res?.error) {
          setError("Invalid email or password. Please try again.");
        } else {
          router.push("/admin/clients");
        }
      } else {
        // Client login
        const res = await signIn("credentials", {
          email: email.trim(),
          applicationId: applicationId.trim(),
          redirect: false,
        });
        if (res?.error) {
          setError("Invalid email or Application ID. Please check and try again.");
        } else {
          router.push("/portal/dashboard");
        }
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#333399] flex items-center justify-center shadow-md">
              <svg viewBox="0 0 24 24" className="w-7 h-7 text-white" fill="currentColor">
                <path d="M1.41 9C5.56 4.83 11.45 2.5 12 2.5s6.44 2.33 10.59 6.5M4.83 12.42C7.17 10.06 9.5 8.5 12 8.5s4.83 1.56 7.17 3.92M8.29 15.88C9.63 14.52 10.79 13.5 12 13.5s2.37 1.02 3.71 2.38M12 19.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
              </svg>
            </div>
            <div>
              <p className="font-bold text-[#333399] text-xl leading-none">Koryahn Technologies</p>
              <p className="text-xs text-slate-500 mt-0.5">Campus Field Survey Portal</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">

          {/* Header strip */}
          <div className="px-6 pt-5 pb-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-800 text-base">Sign In</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Clients use their Application ID · Staff use their password
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">

            {/* Email */}
            <Input
              id="email"
              label="Email Address"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />

            {/* Application ID – client field */}
            <div>
              <Input
                id="applicationId"
                label="Application ID"
                placeholder="KTL-2026-0001"
                value={applicationId}
                onChange={(e) => {
                  setApplicationId(e.target.value.toUpperCase());
                  if (e.target.value) setPassword(""); // mutual exclusion hint
                }}
                autoComplete="off"
                disabled={!!password.trim()}
              />
              <p className="text-xs text-slate-400 mt-1">
                Provided in your welcome email from Koryahn Technologies.
              </p>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs text-slate-400 font-medium">or</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            {/* Password – staff field */}
            <div>
              <Input
                id="password"
                label="Password"
                type="password"
                placeholder="Staff / consultant password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (e.target.value) setApplicationId(""); // mutual exclusion hint
                }}
                autoComplete="current-password"
                disabled={!!applicationId.trim()}
              />
            </div>

            {/* Mode indicator */}
            {modeHint && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#33339910] border border-[#33339930]">
                <span className="w-2 h-2 rounded-full bg-[#333399] shrink-0" />
                <p className="text-xs font-medium text-[#333399]">{modeHint}</p>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full !bg-[#333399] hover:!bg-[#2a2a80]"
              loading={loading}
              size="lg"
            >
              {loading ? "Signing in…" : "Sign In"}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          Need help?{" "}
          <a href="mailto:support@koryahntech.net" className="text-[#333399] hover:underline">
            support@koryahntech.net
          </a>
        </p>
      </div>
    </div>
  );
}
