import type { ReactNode } from "react";
import type { Niche } from "@/lib/types";

/* One small original illustration per niche. Shared night palette so they read as a set. */
const S: Record<Niche, { sky: string; art: ReactNode }> = {
  food: {
    sky: "#0E3A47",
    art: (<><circle cx="236" cy="48" r="26" fill="#FFB627" /><path d="M0 150h320v50H0Z" fill="#D4574E" /><path d="M0 150h320v8H0Z" fill="#000" opacity=".15" /><path d="M112 150c-10-32 6-52 14-64l-6-14h48l-6 14c10 14 24 34 14 64Z" fill="#F0C46A" /><path d="M126 90 88 70l-6 6 34 34Z" fill="#F0C46A" /><path d="M172 92c30-8 34 34 4 40" fill="none" stroke="#F0C46A" strokeWidth="8" /><path d="M128 72h32l-10-16h-12Z" fill="#C98500" /><circle cx="144" cy="52" r="6" fill="#C98500" /><path d="M210 150v-20h34v20c0 6-6 10-17 10s-17-4-17-10Z" fill="#F4F1EA" /><path d="M220 120c-4-8 6-10 2-18M232 120c-4-8 6-10 2-18" stroke="#F4F1EA" strokeWidth="3" fill="none" opacity=".7" strokeLinecap="round" /></>),
  },
  beauty: {
    sky: "#6E2F45",
    art: (<><circle cx="86" cy="66" r="44" fill="#E79A8F" /><path d="M0 156h320v44H0Z" fill="#3B1826" /><rect x="138" y="84" width="60" height="78" rx="12" fill="#F6E3D8" /><rect x="152" y="62" width="32" height="26" rx="4" fill="#FFB627" /><path d="M138 122h60v28c0 7-5 12-12 12h-36c-7 0-12-5-12-12Z" fill="#E79A8F" /><rect x="214" y="104" width="22" height="58" rx="4" fill="#C98500" /><path d="M216 104V84l18-10v30Z" fill="#D4574E" /><ellipse cx="96" cy="150" rx="28" ry="12" fill="#F6E3D8" /><ellipse cx="96" cy="147" rx="20" ry="7" fill="#fff" /></>),
  },
  tech: {
    sky: "#26336F",
    art: (<><circle cx="244" cy="58" r="38" fill="#8FD0DE" opacity=".5" /><path d="M0 160h320v40H0Z" fill="#141C42" /><path d="M96 124c0-46 22-70 60-70s60 24 60 70" fill="none" stroke="#F4F1EA" strokeWidth="10" /><rect x="82" y="110" width="30" height="52" rx="14" fill="#FFB627" /><rect x="200" y="110" width="30" height="52" rx="14" fill="#FFB627" /><path d="M140 136v-16M156 146v-36M172 136v-16" stroke="#8FD0DE" strokeWidth="6" strokeLinecap="round" /></>),
  },
  travel: {
    sky: "#C4603F",
    art: (<><circle cx="220" cy="70" r="34" fill="#FFD37A" /><path d="M0 130c60-40 100-30 160 0s110 10 160-16v86H0Z" fill="#8E3A2C" /><path d="M0 160c70-30 120-20 180 0s100 4 140-10v50H0Z" fill="#4C1D1C" /><path d="m70 128 34-44 34 44Z" fill="#F4F1EA" /><path d="m104 84 34 44h-30Z" fill="#D9CDB8" /><path d="m96 128 8-22 8 22Z" fill="#4C1D1C" /><path d="M262 150V96m0 6c-14-10-24-4-28 4m28-4c14-10 24-4 28 4m-28-4c-4-14-16-14-22-10m22 10c4-14 16-14 22-10" stroke="#1F3B30" strokeWidth="5" fill="none" strokeLinecap="round" /></>),
  },
  fitness: {
    sky: "#0E6F73",
    art: (<><circle cx="80" cy="56" r="28" fill="#FFB627" /><path d="M0 146c80-24 220-24 320 0v54H0Z" fill="#083F45" /><path d="M126 200c10-24 20-40 34-54h10c10 14 22 30 30 54Z" fill="#D4574E" /><path d="M164 150v50" stroke="#F4F1EA" strokeWidth="3" strokeDasharray="8 8" /><path d="M176 118c6-14 20-24 34-28l16 14 30 6c10 2 12 14 4 16h-82Z" fill="#F4F1EA" /><path d="M174 126h90v8h-84c-6 0-8-4-6-8Z" fill="#FFB627" /><path d="m208 102 12 8m-22-2 12 8" stroke="#0E6F73" strokeWidth="4" strokeLinecap="round" /></>),
  },
  family: {
    sky: "#3E6FA0",
    art: (<><circle cx="60" cy="50" r="24" fill="#FFD37A" /><path d="M0 150c90-20 230-20 320 0v50H0Z" fill="#2E5D4B" /><path d="m206 26 40 34-26 46-44-28Z" fill="#D4574E" /><path d="m206 26 14 80M176 78l70-18" stroke="#F4F1EA" strokeWidth="2.5" /><path d="M220 106c10 20-24 22-60 48" fill="none" stroke="#F4F1EA" strokeWidth="2.5" /><circle cx="150" cy="130" r="9" fill="#E9B98F" /><path d="M138 168c0-18 4-26 12-26s12 8 12 26Z" fill="#FFB627" /><circle cx="112" cy="112" r="12" fill="#B97A4B" /><path d="M94 168c0-28 6-42 18-42s18 14 18 42Z" fill="#F4F1EA" /></>),
  },
  fashion: {
    sky: "#4F4A93",
    art: (<><path d="M160 0v24" stroke="#F4F1EA" strokeWidth="3" /><path d="M160 24c14 0 12 14 0 18l-50 26h100Z" fill="none" stroke="#F4F1EA" strokeWidth="5" strokeLinejoin="round" /><path d="M118 66h84l12 26-20 8 22 80H104l22-80-20-8Z" fill="#FFB627" /><path d="m146 66 14 24 14-24Z" fill="#4F4A93" /><path d="M126 100h68l4 14h-76Z" fill="#D4574E" /><circle cx="260" cy="60" r="20" fill="#E79A8F" /><path d="M0 184h320v16H0Z" fill="#2A2659" /></>),
  },
  home: {
    sky: "#7D5A2E",
    art: (<><rect x="38" y="28" width="84" height="84" rx="42" fill="#8FD0DE" /><path d="M80 28v84M38 74h84" stroke="#7D5A2E" strokeWidth="4" /><path d="M0 164h320v36H0Z" fill="#3F2A12" /><path d="M140 118c0-12 8-18 20-18h80c12 0 20 6 20 18v40H140Z" fill="#D4574E" /><rect x="126" y="124" width="28" height="42" rx="12" fill="#B8443C" /><rect x="246" y="124" width="28" height="42" rx="12" fill="#B8443C" /><rect x="172" y="112" width="34" height="28" rx="6" fill="#FFD37A" /><path d="M288 166V70m-16 0h32l-8-26h-16Z" stroke="#F4F1EA" strokeWidth="4" fill="#FFB627" /></>),
  },
};

export function Scene({ niche, className }: { niche: Niche; className?: string }) {
  const { sky, art } = S[niche];
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true" focusable="false">
      <rect width="320" height="200" fill={sky} />
      <g fill="#fff" opacity=".55"><circle cx="24" cy="30" r="1.6" /><circle cx="130" cy="18" r="1.4" /><circle cx="196" cy="22" r="1.8" /><circle cx="292" cy="24" r="1.4" /><circle cx="300" cy="96" r="1.6" /><circle cx="18" cy="104" r="1.4" /></g>
      {art}
    </svg>
  );
}
