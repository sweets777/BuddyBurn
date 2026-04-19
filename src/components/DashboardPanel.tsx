"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  tdee: number;
  currentWeightKg: number;
  petName: string | null;
  petStage: string | null;
  activeGoal:
    | {
        goalType: string;
        targetDeltaMin: number;
        targetDeltaMax: number;
      }
    | null;
  todayLog:
    | {
        intakeKcal: number;
        exerciseMinutes: number;
        burnedKcal: number;
        note: string | null;
      }
    | null;
};

const exerciseTypes = [
  { value: "walking", label: "快走" },
  { value: "jogging", label: "慢跑" },
  { value: "cycling", label: "單車" },
  { value: "swim", label: "游泳" },
  { value: "yoga", label: "瑜珈" },
  { value: "hiit", label: "HIIT" },
  { value: "strength", label: "重訓" },
];

export function DashboardPanel({ tdee, currentWeightKg, petName, petStage, activeGoal, todayLog }: Props) {
  const router = useRouter();
  const [intakeKcal, setIntakeKcal] = useState(todayLog?.intakeKcal ?? 0);
  const [exerciseMinutes, setExerciseMinutes] = useState(todayLog?.exerciseMinutes ?? 0);
  const [burnedKcal, setBurnedKcal] = useState(todayLog?.burnedKcal ?? 0);
  const [exerciseType, setExerciseType] = useState("walking");
  const [note, setNote] = useState(todayLog?.note ?? "");
  const [estimateMode, setEstimateMode] = useState(false);
  const [weightKg, setWeightKg] = useState(currentWeightKg);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const delta = useMemo(() => intakeKcal - tdee, [intakeKcal, tdee]);

  const saveDaily = async () => {
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/daily-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intakeKcal,
          exerciseMinutes,
          burnedKcal,
          estimateMode,
          exerciseType,
          exerciseTags: [exerciseType],
          note,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error ?? "儲存失敗");
        return;
      }
      setMessage("今日紀錄已更新");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const updateWeight = async () => {
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/weight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weightKg }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error ?? "更新體重失敗");
        return;
      }
      setMessage("體重已更新，TDEE 已重算");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/auth");
    router.refresh();
  };

  return (
    <div className="grid-main">
      <section className="card" style={{ padding: "1rem", display: "grid", gap: "0.85rem" }}>
        <h2 style={{ margin: 0 }}>今日快速輸入</h2>
        <label className="field">
          攝取熱量（kcal）
          <input type="number" value={intakeKcal} min={0} onChange={(e) => setIntakeKcal(Number(e.target.value))} />
        </label>
        <label className="field">
          運動時長（分鐘）
          <input type="number" value={exerciseMinutes} min={0} onChange={(e) => setExerciseMinutes(Number(e.target.value))} />
        </label>
        <label className="field">
          運動類型
          <select value={exerciseType} onChange={(e) => setExerciseType(e.target.value)}>
            {exerciseTypes.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          消耗熱量（kcal）
          <input type="number" value={burnedKcal} min={0} onChange={(e) => setBurnedKcal(Number(e.target.value))} />
        </label>
        <label style={{ display: "flex", gap: "0.5rem", alignItems: "center", fontSize: "0.9rem" }}>
          <input type="checkbox" checked={estimateMode} onChange={(e) => setEstimateMode(e.target.checked)} />
          改用運動類型 + 時長估算消耗熱量
        </label>
        <label className="field">
          備註
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} />
        </label>
        <button className="btn btn-primary" type="button" disabled={loading} onClick={saveDaily}>
          {loading ? "儲存中..." : "儲存今日紀錄"}
        </button>
      </section>

      <section style={{ display: "grid", gap: "1rem" }}>
        <div className="card" style={{ padding: "1rem" }}>
          <p style={{ margin: 0, color: "var(--muted)" }}>今日熱量差</p>
          <h3 style={{ margin: "0.3rem 0" }}>{Math.round(delta)} kcal</h3>
          <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--muted)" }}>公式：攝取 - TDEE，TDEE 目前 {Math.round(tdee)} kcal</p>
        </div>

        <div className="card" style={{ padding: "1rem", display: "grid", gap: "0.55rem" }}>
          <h3 style={{ margin: 0 }}>體重更新</h3>
          <label className="field">
            目前體重（kg）
            <input type="number" value={weightKg} min={20} onChange={(e) => setWeightKg(Number(e.target.value))} />
          </label>
          <button className="btn btn-secondary" type="button" onClick={updateWeight} disabled={loading}>
            更新體重並重算 TDEE
          </button>
        </div>

        <div className="card" style={{ padding: "1rem" }}>
          <h3 style={{ marginTop: 0 }}>寵物狀態</h3>
          <p style={{ margin: "0.2rem 0" }}>目前夥伴：{petName ?? "尚未領養"}</p>
          <p style={{ margin: "0.2rem 0" }}>體態階段：{petStage ?? "standard"}</p>
          <p style={{ margin: "0.2rem 0", color: "var(--muted)", fontSize: "0.92rem" }}>
            寵物會依 7 日熱量趨勢改變狀態。
          </p>
        </div>

        <div className="card" style={{ padding: "1rem" }}>
          <h3 style={{ marginTop: 0 }}>目前任務</h3>
          {activeGoal ? (
            <>
              <p style={{ margin: "0.2rem 0" }}>目標：{activeGoal.goalType}</p>
              <p style={{ margin: "0.2rem 0", color: "var(--muted)" }}>
                建議區間：{activeGoal.targetDeltaMin} ~ {activeGoal.targetDeltaMax} kcal/day
              </p>
            </>
          ) : (
            <p style={{ margin: 0, color: "var(--muted)" }}>尚未建立目標，可到任務頁建立。</p>
          )}
        </div>

        <button className="btn btn-secondary" type="button" onClick={logout}>
          登出
        </button>
      </section>

      {message ? <p style={{ margin: 0, color: message.includes("失敗") ? "var(--danger)" : "#176950" }}>{message}</p> : null}
    </div>
  );
}
