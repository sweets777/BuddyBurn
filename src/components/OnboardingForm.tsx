"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const activityOptions = [
  { value: "sedentary", label: "久坐（1.2）", factor: 1.2 },
  { value: "light", label: "輕量活動（1.375）", factor: 1.375 },
  { value: "moderate", label: "中量活動（1.55）", factor: 1.55 },
  { value: "very_active", label: "高度活動（1.725）", factor: 1.725 },
] as const;

function calcBmr(weight: number, height: number, age: number, sex: "male" | "female" | "other") {
  const base = 10 * weight + 6.25 * height - 5 * age;
  if (sex === "male") return base + 5;
  if (sex === "female") return base - 161;
  return base - 78;
}

export function OnboardingForm() {
  const router = useRouter();
  const [heightCm, setHeightCm] = useState(165);
  const [weightKg, setWeightKg] = useState(60);
  const [age, setAge] = useState(24);
  const [sex, setSex] = useState<"male" | "female" | "other">("other");
  const [activityLevel, setActivityLevel] = useState<(typeof activityOptions)[number]["value"]>("light");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const preview = useMemo(() => {
    const factor = activityOptions.find((x) => x.value === activityLevel)?.factor ?? 1.2;
    const bmr = calcBmr(weightKg, heightCm, age, sex);
    const tdee = bmr * factor;
    return { bmr: Math.round(bmr), tdee: Math.round(tdee) };
  }, [activityLevel, age, heightCm, sex, weightKg]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heightCm,
          weightKg,
          age,
          sex,
          activityLevel,
        }),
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
        setMessage(data.error ?? "儲存失敗");
        return;
      }
      router.push("/pet-select");
      router.refresh();
    } catch {
      setMessage("連線失敗，請稍後再試");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card" onSubmit={submit} style={{ padding: "1rem", display: "grid", gap: "0.8rem" }}>
      <h2 style={{ margin: 0 }}>建立基本資料</h2>
      <label className="field">
        身高（cm）
        <input type="number" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} min={100} max={260} required />
      </label>
      <label className="field">
        體重（kg）
        <input type="number" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} min={20} max={350} step="0.1" required />
      </label>
      <label className="field">
        年齡
        <input type="number" value={age} onChange={(e) => setAge(Number(e.target.value))} min={12} max={95} required />
      </label>
      <label className="field">
        性別
        <select value={sex} onChange={(e) => setSex(e.target.value as "male" | "female" | "other")}>
          <option value="male">男</option>
          <option value="female">女</option>
          <option value="other">其他</option>
        </select>
      </label>
      <label className="field">
        活動量
        <select value={activityLevel} onChange={(e) => setActivityLevel(e.target.value as (typeof activityOptions)[number]["value"])}>
          {activityOptions.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </label>

      <div className="card" style={{ padding: "0.8rem", background: "#f8fffb" }}>
        <p style={{ margin: 0, color: "var(--muted)" }}>估算</p>
        <p style={{ margin: "0.3rem 0" }}>BMR: {preview.bmr} kcal</p>
        <p style={{ margin: 0 }}>TDEE: {preview.tdee} kcal</p>
      </div>

      <button className="btn btn-primary" type="submit" disabled={loading}>
        {loading ? "儲存中..." : "儲存並前往選寵物"}
      </button>
      {message ? <p style={{ color: "var(--danger)", margin: 0 }}>{message}</p> : null}
    </form>
  );
}
