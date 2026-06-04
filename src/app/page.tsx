import Link from "next/link";
import TryDemoButton from "@/components/TryDemoButton";

export default function Home() {
  return (
    <main className="marketing-shell">
      <section className="marketing-hero">
        <h1>Application Builder</h1>
        <p className="marketing-copy">
          Build structured business applications with generated forms, tables,
          and record management — from a single project description.
        </p>
        <div className="marketing-actions">
          <Link href="/register" className="btn-primary">
            Get Started
          </Link>
          <Link href="/login" className="btn-secondary">
            Sign In
          </Link>
          <TryDemoButton />
        </div>
        <p className="demo-note">
          Recruiters can instantly explore the platform using Demo Mode.
        </p>
      </section>
    </main>
  );
}
