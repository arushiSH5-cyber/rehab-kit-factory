// Thin line icons (24px grid, 1.6 stroke).
const P: Record<string, React.ReactNode> = {
  plan: <><rect x="5" y="3" width="14" height="18" rx="3" /><path d="M9 8h6M9 12h6M9 16h3" /></>,
  illustrate: <><path d="M4 20c3 0 5-2 5-4.5S7 12 5 13.5 3 18 4 20Z" /><path d="M9.5 14.5 19 5a1.8 1.8 0 0 1 2.5 2.5L12 17" /></>,
  design: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18M9 9v11" /></>,
  check: <><path d="M12 3 4.5 6v5.5c0 4.5 3.2 8.2 7.5 9.5 4.3-1.3 7.5-5 7.5-9.5V6L12 3Z" /><path d="m8.8 12 2.2 2.2 4.4-4.6" /></>,
  approve: <><circle cx="10" cy="8" r="3.5" /><path d="M3.5 20c.8-3.6 3.4-5.5 6.5-5.5 1.5 0 2.9.4 4 1.3" /><path d="m15 18 2 2 4-4.5" /></>,
  stroke: <><path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12M11 11V5a1.5 1.5 0 0 1 3 0v6M14 11V6.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6.5 7S5 18.5 4.5 16l-1-3.2A1.4 1.4 0 0 1 6 11.8L8 14" /></>,
  knee: <><path d="M9 3v7.5c0 1 .6 1.9 1.5 2.3l2 .9c.9.4 1.5 1.3 1.5 2.3V21" /><circle cx="11.5" cy="12.5" r="2.2" /></>,
  sports: <><circle cx="12" cy="12" r="8.5" /><path d="m12 7.5 3.8 2.8-1.5 4.4H9.7l-1.5-4.4L12 7.5Z" /></>,
  back: <><path d="M12 3v18" /><path d="M9 5.5h6M8.5 9h7M8.5 12.5h7M9 16h6M9.5 19.5h5" /></>,
  falls: <><circle cx="12" cy="4.5" r="2" /><path d="M12 7v6l-3 7M12 13l3 7M8 10h8" /><path d="M4 21h16" /></>,
  parkinsons: <><path d="M7 20h4M13 4h4" /><path d="M9 20c0-5 6-11 6-16" strokeDasharray="2 2.5" /></>,
  kids: <><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /><rect x="8.5" y="5" width="7" height="7" rx="1.5" /></>,
  speech: <><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5v-7Z" /><path d="M8.5 10h.01M12 10h.01M15.5 10h.01" /></>,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.6 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.6-3.5-8.5s1-5.9 3.5-8.5Z" /></>,
  calendar: <><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M4 10h16M9 3v4M15 3v4" /></>,
  phone: <><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>,
  speaker: <><path d="M5 9.5h3l4-3.5v12l-4-3.5H5v-5Z" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></>,
  print: <><path d="M7 9V3.5h10V9" /><rect x="4" y="9" width="16" height="8" rx="2" /><path d="M7 14h10v6.5H7z" /></>,
  bolt: <><path d="M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8Z" /></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  note: <><path d="M5 4h10l4 4v12H5z" /><path d="M15 4v4h4M8.5 12h7M8.5 16h5" /></>,
};

export default function Icon({ name, size = 22, stroke = "currentColor", width = 1.6 }: { name: string; size?: number; stroke?: string; width?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {P[name] ?? P.plan}
    </svg>
  );
}
