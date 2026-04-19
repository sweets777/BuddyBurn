"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Mode = "login" | "register";

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>("register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const raw = await response.text();
      let data: { error?: string } = {};
      if (raw) {
        try {
          data = JSON.parse(raw) as { error?: string };
        } catch {
          data = { error: "伺服器回傳格式錯誤，請稍後再試" };
        }
      }
      if (!response.ok) {
        setMessage(data.error ?? "操作失敗");
        return;
      }
      router.push("/onboarding");
      router.refresh();
    } catch {
      setMessage("連線失敗，請確認伺服器已啟動");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="shell" style={{ maxWidth: "560px", display: "grid", placeItems: "center" }}>
      <section className="card" style={{ width: "100%", padding: "1.2rem" }}>
        <p style={{ margin: 0, color: "var(--muted)" }}>BuddyBurn</p>
        <h1 style={{ marginTop: "0.3rem" }}>開始你的健康養成</h1>

        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
          <button type="button" className="btn btn-secondary" onClick={() => setMode("register")}>註冊</button>
          <button type="button" className="btn btn-secondary" onClick={() => setMode("login")}>登入</button>
        </div>

        <form onSubmit={submit} style={{ display: "grid", gap: "0.9rem" }}>
          <label className="field">
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="field">
            密碼
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
          </label>
          <button className="btn btn-primary" disabled={loading} type="submit">
            {loading ? "處理中..." : mode === "register" ? "建立帳號" : "登入"}
          </button>
          {message ? <p style={{ color: "var(--danger)", margin: 0 }}>{message}</p> : null}
        </form>
      </section>
    </main>
  );
}
