"use client";

import { AppShell } from "@/components/AppShell";
import { useEffect, useState } from "react";

type GoalType = "lose_fat" | "maintain" | "build_muscle";

type Goal = {
  id: string;
  goalType: GoalType;
  startDate: string;
  endDate: string;
  targetDeltaMin: number;
  targetDeltaMax: number;
  status: string;
};

const goalTypeLabel: Record<GoalType, string> = {
  lose_fat: "減重",
  maintain: "維持",
  build_muscle: "增肌",
};

const TrashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M8 4h8l.6 1.6H20V8H4V5.6h3.4L8 4Zm-1 5h10l-.7 9.2a2 2 0 0 1-2 1.8H9.7a2 2 0 0 1-2-1.8L7 9Zm3 2v6m4-6v6"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function GoalsPage() {
  const [goalType, setGoalType] = useState<GoalType>("lose_fat");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString().slice(0, 10));
  const [goals, setGoals] = useState<Goal[]>([]);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editingGoalType, setEditingGoalType] = useState<GoalType>("lose_fat");
  const [editingStartDate, setEditingStartDate] = useState("");
  const [editingEndDate, setEditingEndDate] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    const response = await fetch("/api/goals");
    const data = await response.json();
    if (response.ok) setGoals(data.goals);
  };

  useEffect(() => {
    void load();
  }, []);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    const response = await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ goalType, startDate, endDate }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error ?? "建立失敗");
      return;
    }
    setMessage("目標建立完成");
    await load();
  };

  const startEdit = (goal: Goal) => {
    setEditingGoalId(goal.id);
    setEditingGoalType(goal.goalType);
    setEditingStartDate(goal.startDate.slice(0, 10));
    setEditingEndDate(goal.endDate.slice(0, 10));
  };

  const saveEdit = async (goalId: string) => {
    setMessage("");
    const response = await fetch(`/api/goals/${goalId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        goalType: editingGoalType,
        startDate: editingStartDate,
        endDate: editingEndDate,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error ?? "更新失敗");
      return;
    }
    setEditingGoalId(null);
    setMessage("目標已更新");
    await load();
  };

  const removeGoal = async (goalId: string) => {
    const confirmed = window.confirm("是否確認刪除？");
    if (!confirmed) return;

    setMessage("");
    const response = await fetch(`/api/goals/${goalId}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error ?? "刪除失敗");
      return;
    }
    if (editingGoalId === goalId) setEditingGoalId(null);
    setMessage("目標已刪除");
    await load();
  };

  return (
    <AppShell>
      <div className="grid-main">
        <form className="card" style={{ padding: "1rem", display: "grid", gap: "0.75rem" }} onSubmit={submit}>
          <h2 style={{ margin: 0 }}>新增任務</h2>
          <label className="field">
            目標類型
            <select value={goalType} onChange={(e) => setGoalType(e.target.value as GoalType)}>
              <option value="lose_fat">減重</option>
              <option value="maintain">維持</option>
              <option value="build_muscle">增肌</option>
            </select>
          </label>
          <label className="field">
            開始日
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
          </label>
          <label className="field">
            結束日
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </label>
          <button className="btn btn-primary" type="submit">
            建立目標
          </button>
          {message ? <p style={{ margin: 0 }}>{message}</p> : null}
        </form>

        <section className="card" style={{ padding: "1rem" }}>
          <h2 style={{ marginTop: 0 }}>最近任務</h2>
          <div style={{ display: "grid", gap: "0.7rem" }}>
            {goals.map((goal) => (
              <article key={goal.id} className="card" style={{ padding: "0.75rem", background: "#fbfffc", position: "relative" }}>
                <button
                  type="button"
                  onClick={() => removeGoal(goal.id)}
                  aria-label="刪除目標"
                  style={{
                    position: "absolute",
                    top: "0.5rem",
                    right: "0.5rem",
                    width: "30px",
                    height: "30px",
                    borderRadius: "999px",
                    border: "1px solid #cfd6dc",
                    background: "linear-gradient(180deg, #fbfcfd 0%, #f1f4f6 100%)",
                    color: "#7a828a",
                    display: "grid",
                    placeItems: "center",
                    cursor: "pointer",
                  }}
                >
                  <TrashIcon />
                </button>

                {editingGoalId === goal.id ? (
                  <div style={{ display: "grid", gap: "0.6rem", paddingTop: "0.3rem" }}>
                    <label className="field">
                      目標類型
                      <select value={editingGoalType} onChange={(e) => setEditingGoalType(e.target.value as GoalType)}>
                        <option value="lose_fat">減重</option>
                        <option value="maintain">維持</option>
                        <option value="build_muscle">增肌</option>
                      </select>
                    </label>
                    <label className="field">
                      開始日
                      <input type="date" value={editingStartDate} onChange={(e) => setEditingStartDate(e.target.value)} />
                    </label>
                    <label className="field">
                      結束日
                      <input type="date" value={editingEndDate} onChange={(e) => setEditingEndDate(e.target.value)} />
                    </label>
                    <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
                      <button className="btn btn-primary" type="button" onClick={() => void saveEdit(goal.id)}>
                        儲存
                      </button>
                      <button className="btn btn-secondary" type="button" onClick={() => setEditingGoalId(null)}>
                        取消
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p style={{ margin: 0, fontWeight: 700 }}>{goalTypeLabel[goal.goalType]}</p>
                    <p style={{ margin: "0.2rem 0", color: "var(--muted)" }}>
                      {goal.startDate.slice(0, 10)} ~ {goal.endDate.slice(0, 10)}
                    </p>
                    <p style={{ margin: "0.2rem 0", color: "var(--muted)" }}>
                      目標區間：{goal.targetDeltaMin} ~ {goal.targetDeltaMax}
                    </p>
                    <p style={{ margin: "0.2rem 0" }}>狀態：{goal.status}</p>
                    <button className="btn btn-secondary" type="button" onClick={() => startEdit(goal)}>
                      編輯
                    </button>
                  </>
                )}
              </article>
            ))}
            {goals.length === 0 ? <p style={{ margin: 0, color: "var(--muted)" }}>尚未建立任務。</p> : null}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
