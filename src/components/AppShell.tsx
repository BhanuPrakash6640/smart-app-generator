"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useState } from "react";

type NavItem = {
  label: string;
  href: string;
  icon: ReactNode;
  match: (pathname: string) => boolean;
};

function SidebarIcon({ children }: { children: ReactNode }) {
  return <span className="sidebar-icon">{children}</span>;
}

export default function AppShell({
  children,
  currentProjectId,
}: {
  children: ReactNode;
  currentProjectId?: string;
}) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const builderHref = currentProjectId
    ? `/builder/${currentProjectId}`
    : "/dashboard";
  const recordsHref = currentProjectId
    ? `/builder/${currentProjectId}#records`
    : "/dashboard#records";

  const navItems: NavItem[] = [
    {
      label: "Dashboard",
      href: "/dashboard",
      match: (path) => path === "/dashboard",
      icon: (
        <SidebarIcon>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
        </SidebarIcon>
      ),
    },
    {
      label: "Projects",
      href: "/dashboard#projects",
      match: () => false,
      icon: (
        <SidebarIcon>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M3 7.5h7l2 2H21v9.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7.5Z" />
            <path d="M3 7.5V5a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v2.5" />
          </svg>
        </SidebarIcon>
      ),
    },
    {
      label: "Builder",
      href: builderHref,
      match: (path) => path.startsWith("/builder"),
      icon: (
        <SidebarIcon>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M12 3 2 12h3v8h6v-6h2v6h6v-8h3L12 3Z" />
          </svg>
        </SidebarIcon>
      ),
    },
    {
      label: "Records",
      href: recordsHref,
      match: () => false,
      icon: (
        <SidebarIcon>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M6 4h12a2 2 0 0 1 2 2v12.5a1.5 1.5 0 0 1-1.5 1.5H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
            <path d="M8 9h8M8 13h8M8 17h5" />
          </svg>
        </SidebarIcon>
      ),
    },
  ];

  return (
    <div className="app-shell">
      <aside className={`app-sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-mark">AB</div>
          <div>
            <p className="sidebar-kicker">Workspace</p>
            <h1>AppBuilder</h1>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`sidebar-link ${active ? "active" : ""}`}
                onClick={() => setIsOpen(false)}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="app-main">
        <div className="app-topbar">
          <button
            type="button"
            className="sidebar-toggle"
            onClick={() => setIsOpen((open) => !open)}
            aria-label="Toggle navigation"
          >
            <span />
            <span />
            <span />
          </button>
          <p className="topbar-title">
            Manage projects, schemas, forms, and records.
          </p>
        </div>
        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}
