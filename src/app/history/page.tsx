"use client";

import { AppShell } from "@/components/AppShell";
import { useEffect, useState } from "react";

type Log = {
  logDate: string;
  intakeKcal: number;
  burnedKcal: number;
  exerciseMinutes: number;
};

type Weight = {
  logDate: string;
  weightKg: number;
};

export default function HistoryPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [weights, setWeights] = useState<Weight[]>([]);

  useEffect(() => {
    const run = async () => {
      const response = await fetch("/api/history");
      const data = await response.json();
      if (!response.ok) return;
      setLogs(data.logs);
      setWeights(data.weights);
    };
    void run();
  }, []);

  return (
    <AppShell>
      <div className="grid-main">
        <section className="card" style={{ padding: "1rem" }}>
          <h2 style={{ marginTop: 0 }}>30日飲食/運動</h2>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th align="left">日期</th>
                  <th align="left">攝取</th>
                  <th align="left">消耗</th>
                  <th align="left">運動分鐘</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.logDate}>
                    <td>{log.logDate.slice(0, 10)}</td>
                    <td>{log.intakeKcal}</td>
                    <td>{log.burnedKcal}</td>
                    <td>{log.exerciseMinutes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card" style={{ padding: "1rem" }}>
          <h2 style={{ marginTop: 0 }}>30日體重</h2>
          <div style={{ display: "grid", gap: "0.4rem" }}>
            {weights.map((item) => (
              <div key={item.logDate} className="card" style={{ padding: "0.65rem", background: "#fbfffc" }}>
                <strong>{item.logDate.slice(0, 10)}</strong>
                <span style={{ marginLeft: "0.6rem" }}>{item.weightKg} kg</span>
              </div>
            ))}
            {weights.length === 0 ? <p style={{ margin: 0, color: "var(--muted)" }}>還沒有體重記錄</p> : null}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
