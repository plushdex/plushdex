"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase-client";

function SignInForm() {
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const supabase = createClient();

  const handleSubmit = async () => {
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Please fill in all required fields.");
      return;
    }
    if (mode === "register" && !name.trim()) {
      setError("Please enter a display name.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: name },
        },
      });
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
    }

    router.push(redirect);
    router.refresh();
  };

  return (
    <div className="max-w-sm mx-auto px-4 py-16">
      <div className="text-center mb-6">
        <div className="text-lg mb-1">◉</div>
        <h1 className="font-serif text-xl font-bold text-pdx-text mb-0.5">
          {mode === "signin" ? "Sign in to PlushDex" : "Create an Account"}
        </h1>
        <p className="text-[13px] text-pdx-text-lt">
          {mode === "signin"
            ? "Track your collection and wishlist"
            : "Join the PlushDex community"}
        </p>
      </div>

      <div className="bg-pdx-card border border-pdx-border rounded-card p-6">
        {mode === "register" && (
          <div className="mb-3">
            <label className="block text-xs font-bold text-pdx-text mb-1">
              Display Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="How you'd like to be known"
              className="w-full px-3 py-2 rounded-lg border border-pdx-border bg-pdx-card text-[13px] font-semibold text-pdx-text outline-none focus:border-pdx-accent/50"
            />
          </div>
        )}
        <div className="mb-3">
          <label className="block text-xs font-bold text-pdx-text mb-1">
            Email
          </label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="you@example.com"
            className="w-full px-3 py-2 rounded-lg border border-pdx-border bg-pdx-card text-[13px] font-semibold text-pdx-text outline-none focus:border-pdx-accent/50"
          />
        </div>
        <div className="mb-4">
          <label className="block text-xs font-bold text-pdx-text mb-1">
            Password
          </label>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder={mode === "register" ? "At least 6 characters" : "Your password"}
            className="w-full px-3 py-2 rounded-lg border border-pdx-border bg-pdx-card text-[13px] font-semibold text-pdx-text outline-none focus:border-pdx-accent/50"
          />
        </div>

        {error && (
          <div className="px-3 py-2 rounded-lg bg-pdx-accent-bg border border-pdx-accent/20 text-xs font-semibold text-pdx-accent mb-3">
            {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-pdx-accent text-white text-sm font-bold cursor-pointer mb-3 hover:bg-pdx-accent-hover transition-colors disabled:opacity-60"
        >
          {loading
            ? "..."
            : mode === "signin"
            ? "Sign In"
            : "Create Account"}
        </button>

        <div className="text-center text-[13px] text-pdx-text-md">
          {mode === "signin" ? (
            <>
              Don&apos;t have an account?{" "}
              <button
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className="bg-transparent border-none text-pdx-accent font-bold cursor-pointer"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                onClick={() => {
                  setMode("signin");
                  setError("");
                }}
                className="bg-transparent border-none text-pdx-accent font-bold cursor-pointer"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-sm mx-auto px-4 py-16 text-center">
          <div className="text-lg mb-1">◉</div>
          <div className="text-sm text-pdx-text-lt">Loading...</div>
        </div>
      }
    >
      <SignInForm />
    </Suspense>
  );
}
