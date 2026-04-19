"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Pet = {
  id: number;
  displayName: string;
  species: string;
};

const subtitles: Record<string, string> = {
  salamander: "敏捷型養成夥伴",
  frog: "穩定型習慣夥伴",
  frilled_lizard: "爆發型任務夥伴",
};

export function PetPicker({ pets }: { pets: Pet[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const adopt = async () => {
    if (!selected) {
      setMessage("請先選一隻寵物");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/pets/adopt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ petId: selected }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error ?? "領養失敗");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card" style={{ padding: "1rem", display: "grid", gap: "1rem" }}>
      <div>
        <h2 style={{ margin: 0 }}>選擇你的夥伴</h2>
        <p style={{ margin: "0.35rem 0 0", color: "var(--muted)" }}>完成註冊與基本資料後，即可領養一隻寵物。</p>
      </div>
      <div style={{ display: "grid", gap: "0.8rem", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))" }}>
        {pets.map((pet) => (
          <button
            key={pet.id}
            className="card"
            type="button"
            onClick={() => setSelected(pet.id)}
            style={{
              border: selected === pet.id ? "2px solid var(--brand)" : "1px solid #d2e2db",
              padding: "0.8rem",
              textAlign: "left",
              background: "white",
              cursor: "pointer",
            }}
          >
            <div style={{
              height: "80px",
              borderRadius: "0.6rem",
              marginBottom: "0.7rem",
              background: "linear-gradient(135deg, #d6f0e4, #f0f9ef)",
              display: "grid",
              placeItems: "center",
              color: "#356759",
              fontWeight: 700,
            }}>
              圖片佔位
            </div>
            <p style={{ margin: 0, fontWeight: 700 }}>{pet.displayName}</p>
            <p style={{ margin: "0.35rem 0 0", color: "var(--muted)", fontSize: "0.88rem" }}>{subtitles[pet.species] ?? "養成夥伴"}</p>
          </button>
        ))}
      </div>
      <button className="btn btn-primary" type="button" onClick={adopt} disabled={loading}>
        {loading ? "領養中..." : "確認領養"}
      </button>
      {message ? <p style={{ color: "var(--danger)", margin: 0 }}>{message}</p> : null}
    </section>
  );
}
