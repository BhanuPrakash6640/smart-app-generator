"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function TryDemoButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleDemoLogin() {
    setLoading(true);
    try {
      // First, ensure demo user and content exist
      const seedResponse = await fetch("/api/demo/seed", { method: "POST" });
      if (!seedResponse.ok) {
        throw new Error("Failed to initialize demo");
      }

      // Sign in with demo credentials
      const result = await signIn("credentials", {
        email: "demo@smartapp.dev",
        password: "demo123",
        redirect: false,
      });

      if (result?.error) {
        throw new Error("Demo login failed");
      }

      // Redirect to dashboard
      router.push("/dashboard");
      router.refresh();
    } catch {
      setLoading(false);
      alert("Demo is temporarily unavailable. Please try again.");
    }
  }

  return (
    <button
      type="button"
      onClick={handleDemoLogin}
      disabled={loading}
      className="btn-demo"
    >
      {loading ? "Loading Demo..." : "\uD83D\uDE80 Try Demo"}
    </button>
  );
}
