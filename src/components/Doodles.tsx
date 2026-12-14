// Hand-drawn line doodles that float behind the dashboard.
const D = {
  spark: "M20 4 L20 36 M4 20 L36 20 M9 9 L31 31 M31 9 L9 31",
  squiggle: "M4 24 Q14 4 24 24 T44 24 T64 24 T84 24",
  loop: "M8 30 C8 8 40 8 36 26 C32 44 10 36 18 20 C26 6 52 10 56 30",
  arrow: "M6 40 Q30 6 64 18 M52 8 L64 18 L52 28",
  heart: "M30 50 C6 34 6 12 20 10 C27 9 30 16 30 18 C30 16 33 9 40 10 C54 12 54 34 30 50 Z",
  ball: "M30 4 A26 26 0 1 0 30.1 4 M10 20 Q30 34 50 20 M10 40 Q30 26 50 40",
  dumbbell: "M8 22 L8 42 M16 16 L16 48 M16 32 L56 32 M56 16 L56 48 M64 22 L64 42",
  person: "M30 12 A7 7 0 1 0 30.1 12 M30 19 L30 44 M30 26 L16 36 M30 26 L46 14 M30 44 L20 62 M30 44 L42 60",
};
const items: [keyof typeof D, string, string, number, string, number][] = [
  ["spark", "6%", "14%", 34, "#14b8c8", 0],
  ["squiggle", "78%", "6%", 90, "#8b7cf6", 1.2],
  ["person", "92%", "38%", 54, "#4f7cff", 0.6],
  ["heart", "3%", "62%", 44, "#e5484d", 2],
  ["arrow", "56%", "3%", 70, "#14b8c8", 1.6],
  ["ball", "88%", "78%", 50, "#14b8c8", 0.3],
  ["dumbbell", "40%", "92%", 64, "#8b7cf6", 2.4],
  ["loop", "18%", "88%", 64, "#4f7cff", 1],
  ["spark", "70%", "60%", 24, "#8b7cf6", 2.8],
];

export default function Doodles() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden", zIndex: 0 }}>
      {items.map(([k, x, y, s, c, delay], i) => (
        <svg key={i} viewBox="0 0 70 70" width={s} height={s}
          style={{ position: "absolute", left: x, top: y, opacity: 0.32, animation: `doodle 7s ease-in-out ${delay}s infinite` }}>
          <path d={D[k]} fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
            style={{ strokeDasharray: 260, strokeDashoffset: 260, animation: `draw 2.4s ease ${delay * 0.5}s forwards` }} />
        </svg>
      ))}
    </div>
  );
}
