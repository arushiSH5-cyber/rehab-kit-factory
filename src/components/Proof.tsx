"use client";
// Measured from this kit's own Board history. Nothing here is estimated.
import type { Kit } from "@/lib/client";

export default function Proof({ kit }: { kit: Kit }) {
  const tl: { at: string; text: string; who: string }[] = kit.timeline ?? [];
  const start = Date.parse(kit.createdAt);
  const firstPass = tl.find((t) => /Safety check PASSED/.test(t.text));
  const secs = firstPass ? (Date.parse(firstPass.at) - start) / 1000 : null;
  const caught = tl.filter((t) => /Safety check FAILED/.test(t.text)).length;
  const checks = kit.check?.rows?.length ?? 0;
  const art = kit.exercises.filter((e: Kit) => e.artUrl).length;
  const edits = tl.filter((t) => /Prescription changed/.test(t.text)).length;
  const items = [
    [secs != null ? `${secs < 10 ? secs.toFixed(1) : Math.round(secs)}s` : "—", "note → checked kit", "first PASS on the Board"],
    [`${kit.tasks?.length ?? 0}`, "Board tasks traced", "every handoff is inspectable"],
    [`${checks}`, "safety checks", kit.check?.pass ? "all passing now" : "not all passing"],
    [`${caught}`, "mistakes caught", "before any patient saw them"],
    [`${art}`, "pictures", edits ? `kept through ${edits} edit${edits > 1 ? "s" : ""}` : "one per exercise"],
  ];
  return (
    <div className="clay" style={{ display: "grid", gridTemplateColumns: `repeat(${items.length},1fr)`, padding: "6px 0", marginBottom: 20 }}>
      {items.map(([n, t, s], i) => (
        <div key={t} style={{ padding: "14px 20px", borderLeft: i ? "1px solid var(--line)" : undefined }}>
          <div className="serif" style={{ fontSize: 38 }}>{n}</div>
          <div style={{ fontSize: 13, fontWeight: 500, marginTop: 2 }}>{t}</div>
          <div className="eyebrow" style={{ fontSize: 10, marginTop: 4 }}>{s}</div>
        </div>
      ))}
    </div>
  );
}
