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
      style={{
        display: "block",
        width: "100%",
        padding: "12px 24px",
        marginTop: "16px",
        background: "#f9fafb",
        color: "#374151",
        border: "2px solid #d1d5db",
        borderRadius: "6px",
        fontSize: "14px",
        fontWeight: 500,
        cursor: loading ? "not-allowed" : "pointer",
        opacity: loading ? 0.5 : 1,
      }}
    >
      {loading ? "Loading Demo..." : "\uD83D\uDE80 Try Demo"}
    </button>
  );
}
