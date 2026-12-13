// Hand-drawn style line illustrations for each kind of exercise, used when no AI image model is
// available. One dark line figure, one teal "moving part", a dashed motion path with an arrow.

const INK = "#0b1220";
const TEAL = "#14b8c8";
const GHOST = "#c3ccd9";
const TINTS = [
  ["#e7f6f8", "#d5eef3"],
  ["#eaf0fe", "#d9e3fc"],
  ["#efecfe", "#e1dbfb"],
  ["#e8f5ef", "#d6ece2"],
  ["#f1f4f9", "#e2e8f1"],
];

const ln = (d: string, c = INK, w = 15, extra = "") =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const ghost = (d: string) => ln(d, GHOST, 13, `stroke-dasharray="2 22"`);
const motion = (d: string) => ln(d, TEAL, 6, `stroke-dasharray="14 12" marker-end="url(#arrow)"`);
const head = (x: number, y: number, r = 30) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="15"/>`;
const floor = (y: number, x1 = 70, x2 = 442) => ln(`M${x1} ${y} L${x2} ${y}`, "#d7dee8", 6);
const chair = (x: number, seat: number) => ln(`M${x - 70} ${seat - 130} L${x - 70} ${seat} L${x + 30} ${seat} M${x - 60} ${seat} L${x - 60} 412 M${x + 20} ${seat} L${x + 20} 412`, "#9aa6b8", 11);

type Pose = (n: string) => string;

const POSES: [RegExp, Pose][] = [
  // Lying down: heel slides, bridges, back stretches
  [/bridge|hip lift/i, () =>
    floor(380) + head(110, 350) + ln("M145 352 L270 290") + ln("M270 290 L350 270 L370 368", TEAL) +
    ln("M180 340 L215 375") + ghost("M145 360 L270 360") + motion("M270 250 L270 200")],
  [/heel slide|slide|lying|back|knee to chest|pelvic/i, () =>
    floor(380) + head(105, 345) + ln("M140 350 L285 360") + ln("M285 360 L360 270 L425 362", TEAL) +
    ln("M180 352 L240 390") + ghost("M285 360 L440 362") + motion("M440 395 L385 395")],

  // Seated: sit to stand, knee straightening
  [/sit.?to.?stand|stand up|chair rise/i, () =>
    floor(412) + chair(205, 300) + ghost("M215 300 L290 300 L290 410") +
    head(300, 110) + ln("M300 142 L300 270") + ln("M300 270 L290 340 L295 410", TEAL) + ln("M300 270 L320 340 L330 410", TEAL) +
    ln("M300 180 L355 225") + motion("M395 330 L395 160")],
  [/straighten|extension|kick|quad|knee/i, () =>
    floor(412) + chair(205, 300) + head(230, 140) + ln("M230 172 L235 298") + ln("M232 200 L290 250") +
    ln("M235 298 L320 300") + ln("M320 300 L420 290", TEAL) + ghost("M320 300 L320 405") + motion("M345 395 Q 410 380 430 320")],

  // Hands: grips, squeezes, fingers, wrists
  [/wrist|forearm/i, () =>
    ln("M60 330 L452 330", "#9aa6b8", 11) + ln("M120 330 L120 430 M400 330 L400 430", "#9aa6b8", 11) +
    ln("M90 300 L300 300") + ln("M90 270 L300 280") +
    ln("M300 290 L370 220 M318 300 L392 236 M370 220 Q392 206 400 230", TEAL) +
    ghost("M310 300 L410 300") + motion("M430 300 Q460 250 420 200")],
  [/hand|squeeze|grip|ball|finger|wrist|pinch|fist/i, () =>
    `<circle cx="262" cy="235" r="74" fill="#d4f1f4" stroke="${TEAL}" stroke-width="12"/>` +
    ln("M215 460 L215 330 Q160 300 178 236 Q186 208 206 196") +
    ln("M300 460 L300 322 Q372 300 360 228 Q350 160 280 150 Q240 148 222 170") +
    ln("M300 322 Q330 300 336 268") +
    ln("M110 220 L140 235 L110 250", TEAL, 9) + ln("M414 220 L384 235 L414 250", TEAL, 9)],

  // Feet and ankles
  [/heel raise|tiptoe|toe raise|calf raise/i, () =>
    floor(410) + head(256, 100) + ln("M256 132 L256 280") + ln("M256 170 L205 240 M256 170 L307 240") +
    ln("M256 280 L240 380 L250 395 M256 280 L272 380 L282 395", TEAL) + motion("M340 380 L340 300")],
  [/ankle|foot|toe|calf|alphabet|pump/i, () =>
    floor(410) + ln("M220 90 L230 330") + ln("M262 90 L268 320") + ln("M230 330 Q228 380 270 386 L380 388 Q400 360 360 350 L268 320") +
    `<ellipse cx="350" cy="370" rx="78" ry="58" fill="none" stroke="${TEAL}" stroke-width="6" stroke-dasharray="14 12"/>` +
    ln("M420 340 L430 366 L404 368", TEAL, 6)],

  // Standing: balance, march, walking, big steps, reaching
  [/balance|one leg|single leg|tandem|stand/i, () =>
    floor(412) + ln("M360 240 L440 240 M370 240 L370 412", "#9aa6b8", 11) +
    head(240, 100) + ln("M240 132 L240 280") + ln("M240 175 L190 235 M240 175 L360 238") +
    ln("M240 280 L236 410") + ln("M240 280 L300 330 L270 380", TEAL) + motion("M170 330 Q140 300 170 270")],
  [/march|knee lift|high knee/i, () =>
    floor(412) + head(256, 95) + ln("M256 127 L256 275") + ln("M256 170 L210 120 M256 170 L305 230") +
    ln("M256 275 L250 410") + ln("M256 275 L335 275 L330 360", TEAL) + motion("M380 350 L380 250")],
  [/walk|step|stride|gait|big|stair/i, () =>
    floor(412) + head(230, 95) + ln("M232 127 L240 270") + ln("M236 170 L185 235 M236 170 L295 220") +
    ln("M240 270 L190 405") + ln("M240 270 L300 330 L320 405", TEAL) + ghost("M120 412 L170 412") + motion("M330 160 L430 160")],
  [/reach|arm|shoulder|raise|overhead/i, () =>
    floor(412) + head(240, 130) + ln("M240 162 L240 300") + ln("M240 300 L220 410 M240 300 L262 410") +
    ln("M240 200 L200 270") + ln("M240 200 L330 110", TEAL) + ghost("M240 200 L320 250") + motion("M350 230 Q390 170 360 120")],

  // Head and neck
  [/chin|neck|head|tuck/i, () =>
    ln("M200 440 Q205 360 225 325 M320 440 Q318 365 300 330") +
    `<circle cx="256" cy="225" r="92" fill="#fff" stroke="${INK}" stroke-width="15"/>` +
    ln("M346 212 L362 236 L344 244") + `<circle cx="300" cy="200" r="7" fill="${INK}"/>` +
    ln("M300 275 Q320 282 332 270", INK, 9) +
    motion("M460 236 L395 236")],

  // Speech and words
  [/word|speech|say|speak|read|sound|vowel|talk/i, () =>
    `<path d="M160 430 L160 320 Q130 270 150 200 Q180 110 270 110 Q350 115 360 200 L370 250 L390 280 L360 290 L360 330 Q340 350 300 345 L300 430" fill="#fff" stroke="${INK}" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/>` +
    ln("M330 300 L355 300") +
    ln("M410 220 Q425 255 410 290", TEAL, 10) + ln("M440 200 Q462 255 440 310", TEAL, 10) + ln("M470 180 Q498 255 470 330", TEAL, 10)],

  // Games and play for children
  [/block|game|toy|stack|puzzle|bubble|play/i, () =>
    floor(412) +
    `<rect x="150" y="320" width="92" height="92" rx="14" fill="#fff" stroke="${INK}" stroke-width="15"/>` +
    `<rect x="262" y="320" width="92" height="92" rx="14" fill="#fff" stroke="${INK}" stroke-width="15"/>` +
    `<rect x="206" y="212" width="92" height="92" rx="14" fill="#fff" stroke="${INK}" stroke-width="15"/>` +
    `<rect x="240" y="80" width="92" height="92" rx="14" fill="#d4f1f4" stroke="${TEAL}" stroke-width="12" transform="rotate(12 286 126)"/>` +
    motion("M370 110 Q400 170 330 200")],
];

const FALLBACK: Pose = () =>
  floor(412) + head(256, 110) + ln("M256 142 L256 285") + ln("M256 185 L200 250 M256 185 L312 250") +
  ln("M256 285 L225 410 M256 285 L287 410")
  + motion("M350 300 Q390 240 350 180");

export function exerciseDrawing(name: string, i: number): string {
  const [a, b] = TINTS[i % TINTS.length];
  const pose = (POSES.find(([r]) => r.test(name))?.[1] ?? FALLBACK)(name);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<radialGradient id="hl" cx="30%" cy="20%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${TEAL}"/></marker>
</defs>
<rect width="512" height="512" rx="96" fill="url(#bg)"/>
<rect width="512" height="512" rx="96" fill="url(#hl)"/>
${pose}
</svg>`;
}
