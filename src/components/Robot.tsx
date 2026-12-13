// A clay robot, drawn in CSS. state: idle | working | done | failed | waiting
type Props = { color: string; dark: string; badge: string; state?: string; size?: number; human?: boolean };

export default function Robot({ color, dark, badge, state = "idle", size = 1, human = false }: Props) {
  const working = state === "working";
  const done = state === "done";
  const failed = state === "failed";
  const waiting = state === "waiting";
  const dim = state === "idle";
  const s = (n: number) => n * size;
  const clay = "inset 0 -6px 0 rgba(0,0,0,.08), inset 0 6px 10px rgba(255,255,255,.6), 0 12px 18px -10px rgba(92,52,84,.45)";
  return (
    <div
      aria-hidden
      style={{
        position: "relative", width: s(96), height: s(124), margin: "0 auto",
        animation: working ? "bob 1s ease-in-out infinite" : failed ? "shake .5s ease 2" : waiting ? "wiggle 1.6s ease-in-out infinite" : undefined,
        filter: dim ? "saturate(.35) brightness(1.04)" : undefined, transition: "filter .4s",
      }}
    >
      {/* antenna */}
      {!human && (
        <>
          <div style={{ position: "absolute", left: "50%", top: s(2), width: s(4), height: s(14), marginLeft: -s(2), background: dark, borderRadius: 4 }} />
          <div style={{ position: "absolute", left: "50%", top: 0, width: s(13), height: s(13), marginLeft: -s(6.5), borderRadius: "50%", background: working ? "var(--butter-d)" : "var(--red)", boxShadow: working ? "0 0 12px 4px rgba(243,198,91,.8)" : clay }} />
        </>
      )}
      {human && <div style={{ position: "absolute", left: s(18), top: s(8), width: s(60), height: s(26), borderRadius: `${s(30)}px ${s(30)}px ${s(8)}px ${s(8)}px`, background: "#7a4b3a", zIndex: 2 }} />}
      {/* ears */}
      {!human && [0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", top: s(30), [i ? "right" : "left"]: s(2), width: s(12), height: s(24), borderRadius: s(6), background: dark, boxShadow: clay }} />
      ))}
      {/* head */}
      <div style={{ position: "absolute", left: s(12), top: s(14), width: s(72), height: s(58), borderRadius: human ? "50%" : s(20), background: human ? "#f2c9a8" : color, boxShadow: clay }}>
        {[0, 1].map((i) => (
          <div key={i} style={{ position: "absolute", top: s(16), [i ? "right" : "left"]: s(12), width: s(18), height: s(18), borderRadius: "50%", background: "#fff", boxShadow: "inset 0 -2px 0 rgba(0,0,0,.1)" }}>
            <div style={{ position: "absolute", top: s(working ? 5 : 6), left: s(working ? 7 : 5), width: s(9), height: s(9), borderRadius: "50%", background: "#2b2140", transition: "all .3s" }}>
              <div style={{ position: "absolute", top: s(1.5), left: s(2), width: s(3), height: s(3), borderRadius: "50%", background: "#fff" }} />
            </div>
          </div>
        ))}
        <div style={{ position: "absolute", left: "50%", bottom: s(9), width: s(done ? 20 : 14), height: s(done ? 10 : 6), marginLeft: -s(done ? 10 : 7), borderBottom: `${s(3)}px solid #2b2140`, borderRadius: "0 0 20px 20px", transition: "all .3s" }} />
        {(done || working) && [0, 1].map((i) => (
          <div key={i} style={{ position: "absolute", bottom: s(10), [i ? "right" : "left"]: s(6), width: s(9), height: s(6), borderRadius: "50%", background: "rgba(233,142,162,.55)" }} />
        ))}
      </div>
      {/* body */}
      <div style={{ position: "absolute", left: s(20), top: s(70), width: s(56), height: s(38), borderRadius: s(14), background: human ? "#fff" : color, boxShadow: clay, display: "grid", placeItems: "center", fontSize: s(18) }}>
        {badge}
      </div>
      {/* arms */}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", top: s(74), [i ? "right" : "left"]: s(8), width: s(12), height: s(26), borderRadius: s(6), background: human ? "#f2c9a8" : dark, boxShadow: clay, transformOrigin: "top center", transform: working ? `rotate(${i ? -22 : 22}deg)` : undefined, transition: "transform .3s" }} />
      ))}
      {/* legs */}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", bottom: 0, [i ? "right" : "left"]: s(30), width: s(14), height: s(18), borderRadius: `${s(4)}px ${s(4)}px ${s(8)}px ${s(8)}px`, background: human ? "#3b5b8a" : dark, boxShadow: clay }} />
      ))}
      {/* status badge */}
      {(done || failed || waiting) && (
        <div className="pop-in" style={{ position: "absolute", right: -s(4), top: s(6), width: s(28), height: s(28), borderRadius: "50%", display: "grid", placeItems: "center", fontSize: s(15), fontWeight: 900, color: "#fff", background: done ? "var(--green)" : failed ? "var(--red)" : "var(--lilac-d)", boxShadow: clay }}>
          {done ? "✓" : failed ? "!" : "?"}
        </div>
      )}
    </div>
  );
}
