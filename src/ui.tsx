import React from "react";
import { theme } from "./theme";

export function RightPanel({ children }: { children?: React.ReactNode }) {
  return (
    <div
      style={{
        padding: 12,
        background: theme.html.panel,
        border: `2px solid ${theme.html.wood}`,
        borderRadius: 12,
        boxShadow: "0 6px 20px rgba(0,0,0,0.12)",
      }}
    >
      {children}
    </div>
  );
}

export function Tutorial({ steps }: { steps: string[] }) {
  if (!steps?.length) return null;
  return (
    <div style={{ marginTop: 12 }}>
      <h3 style={{ margin: 0 }}>Folding Tutorial</h3>
      <ol style={{ margin: 0, paddingLeft: 18 }}>
        {steps.map((s, i) => (
          <li key={s} style={{ opacity: i === 0 ? 1 : 0.8 }}>
            {s}
          </li>
        ))}
      </ol>
      <div style={{ marginTop: 6, fontSize: 12, opacity: 0.8 }}>
        Hover an item and click “F” to advance. Rotate with ↻ if needed.
      </div>
    </div>
  );
}

export function StatRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        marginBottom: 8,
      }}
    >
      <span style={{ opacity: 0.8 }}>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
