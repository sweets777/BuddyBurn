import Link from "next/link";

const items = [
  { href: "/dashboard", label: "今日" },
  { href: "/goals", label: "任務" },
  { href: "/pet-select", label: "寵物" },
  { href: "/history", label: "趨勢" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell" style={{ paddingBottom: "5rem" }}>
      <header style={{ marginBottom: "1rem" }}>
        <div className="card" style={{ padding: "1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem" }}>
            <div>
              <h1 style={{ margin: 0, fontSize: "1.25rem", letterSpacing: "0.01em" }}>BuddyBurn</h1>
              <p style={{ margin: "0.2rem 0 0", fontSize: "0.8rem", color: "var(--muted)" }}>健康習慣養成</p>
            </div>
            <Link className="btn btn-secondary" href="/auth" prefetch={false}>
              切換帳號
            </Link>
          </div>
        </div>
      </header>

      {children}

      <nav
        className="card"
        style={{
          position: "fixed",
          left: "50%",
          bottom: "1rem",
          transform: "translateX(-50%)",
          width: "min(680px, calc(100% - 1.5rem))",
          padding: "0.5rem",
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: "0.4rem",
          zIndex: 10,
        }}
      >
        {items.map((item) => (
          <Link key={item.href} href={item.href as never} className="btn btn-secondary" style={{ textAlign: "center", padding: "0.6rem" }}>
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
