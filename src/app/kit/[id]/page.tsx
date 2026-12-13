"use client";
import { use, useCallback, useEffect, useState } from "react";
import ExerciseCard from "@/components/ExerciseCard";
import Icon from "@/components/Icon";
import { SPEECH_LANG, api, type Kit } from "@/lib/client";

const today = () => new Date().toISOString().slice(0, 10);

export default function PatientKit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [kit, setKit] = useState<Kit | null>(null);
  const [missing, setMissing] = useState(false);
  const [local, setLocal] = useState(true);

  const load = useCallback(() => api(`/api/kits/${id}`).then(setKit).catch(() => setMissing(true)), [id]);
  useEffect(() => { load(); }, [load]);

  if (missing) return <Center>This kit link doesn&apos;t work. Ask your therapist for a new one.</Center>;
  if (!kit) return <Center>Loading your exercises…</Center>;
  if (kit.status !== "published")
    return <Center>Your therapist hasn&apos;t approved this kit yet. Check back soon.</Center>;

  const hasLocal = kit.exercises.some((e: Kit) => e.local);
  const useLocal = local && hasLocal;
  const lang = useLocal ? SPEECH_LANG[kit.prescription.patient.language] ?? "en-US" : "en-US";
  const doneToday = kit.exercises.filter((e: Kit) => e.doneDates.includes(today())).length;

  function speak(ex: Kit) {
    const L = useLocal && ex.local ? ex.local : ex;
    const text = [L.plainName, ex.dose.split(" · ")[0], ...L.steps, ...(ex.words ?? []), L.safety].join(". ");
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = 0.85;
    speechSynthesis.speak(u);
  }

  async function done(ex: Kit) {
    await api(`/api/kits/${id}/checkin`, { exerciseId: ex.id, date: today() });
    load();
  }

  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: "22px 16px 60px" }}>
      <div className="clay" style={{ padding: 24 }}>
        <div className="eyebrow">From {kit.prescription.therapist.name}</div>
        <h1 style={{ fontSize: 40, margin: "10px 0 14px", lineHeight: 1.05 }}>{useLocal && kit.greetingLocal ? kit.greetingLocal : kit.greeting}</h1>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ flex: 1, height: 10, borderRadius: 999, background: "rgba(255,255,255,.7)", boxShadow: "var(--press)", overflow: "hidden" }}>
            <div style={{ width: `${(doneToday / kit.exercises.length) * 100}%`, height: "100%", background: "linear-gradient(90deg,#14b8c8,#4f7cff)", borderRadius: 999, transition: "width .5s" }} />
          </div>
          <span className="mono" style={{ fontSize: 13 }}>{doneToday}/{kit.exercises.length} today</span>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
          {hasLocal && <button className="btn sm" onClick={() => setLocal(!local)}><Icon name="globe" size={15} /> {useLocal ? "English" : kit.languageName}</button>}
          <a className="btn sm" href={kit.icsUrl}><Icon name="calendar" size={15} /> Reminders</a>
          <button className="btn sm" onClick={() => print()}><Icon name="print" size={15} /> Print</button>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 18 }}>
        {kit.exercises.map((ex: Kit, i: number) => (
          <ExerciseCard key={ex.id} ex={ex} i={i} big local={useLocal} onSpeak={() => speak(ex)} done={ex.doneDates.includes(today())} onDone={() => done(ex)} />
        ))}
      </div>

      <p className="muted" style={{ fontSize: 14, textAlign: "center", marginTop: 26 }}>
        Stop and call your care team if something hurts more than usual. This kit was checked against your prescription and approved by {kit.approval?.by ?? "your therapist"}.
      </p>
    </main>
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return (
    <main style={{ minHeight: "80vh", display: "grid", placeItems: "center", padding: 24 }}>
      <div className="clay serif" style={{ padding: 30, fontSize: 30, textAlign: "center", maxWidth: 440, lineHeight: 1.15 }}>{children}</div>
    </main>
  );
}
