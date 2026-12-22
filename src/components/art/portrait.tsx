import type { Creator } from "@/lib/types";

/** Original flat portrait drawn from a creator's look. Decorative: the name always sits beside it. */
export function Portrait({ creator, className }: { creator: Creator; className?: string }) {
  const { hair, skin, hairColour, garment, backdrop, beard, glasses } = creator.look;
  const covered = hair === "hijab" || hair === "ghutra";
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false">
      <rect width="100" height="100" fill={backdrop} />
      <circle cx="78" cy="22" r="30" fill="#fff" opacity=".18" />
      {hair === "long" && <path d="M28 44c0-17 9-27 22-27s23 10 23 27c0 14 5 24 3 38H25c-3-13 3-24 3-38Z" fill={hairColour} />}
      {hair === "curly" && <g fill={hairColour}><circle cx="33" cy="38" r="11" /><circle cx="67" cy="38" r="11" /><circle cx="39" cy="26" r="11" /><circle cx="61" cy="26" r="11" /><circle cx="50" cy="22" r="11" /></g>}
      {hair === "bun" && <circle cx="58" cy="15" r="9" fill={hairColour} />}
      {covered && <path d="M50 14c-17 0-25 12-25 29 0 16-5 27-9 41h68c-4-14-9-25-9-41 0-17-8-29-25-29Z" fill={hairColour} />}
      <path d="M10 104c2-21 16-30 40-30s38 9 40 30Z" fill={garment} />
      {!covered && <path d="M42 60h16v13c0 5-3.5 8-8 8s-8-3-8-8Z" fill={skin} />}
      {!covered && <path d="M42 66c4 5 12 5 16 0v3c-4 5-12 5-16 0Z" fill="#000" opacity=".12" />}
      <ellipse cx="50" cy="47" rx="16.5" ry="20" fill={skin} />
      {beard && <path d="M33.7 49c1 1.5 3 4 6 5 3-2.5 17-2.5 20.6 0 3-1 5-3.5 6-5 0 11-6 19-16.3 19S33.7 60 33.7 49Z" fill={covered || hair === "cap" ? "#1C1A20" : hairColour} />}
      {hair === "short" && <path d="M32.5 45c-2-17 6-25 18-25 13 0 19 9 17 25-2-6-4-9-7-11-8 2-18 2-23-1-3 3-4 7-5 12Z" fill={hairColour} />}
      {(hair === "long" || hair === "bun") && <path d="M32.5 47c-2-18 6-27 18-27 13 0 19 10 17 27-3-8-7-13-14-16-4 6-14 9-21 16Z" fill={hairColour} />}
      {hair === "curly" && <path d="M33 42c1-9 7-14 17-14s16 5 17 14c-5-6-11-8-17-8s-12 2-17 8Z" fill={hairColour} />}
      {hair === "cap" && <g fill={hairColour}><path d="M32 39c0-13 7-20 18-20s18 7 18 20Z" /><path d="M31 37h45c2 0 2 5-1 5H33c-2 0-3-2-2-5Z" /></g>}
      {hair === "hijab" && <path d="M50 21c-13 0-20 9-20 25 0 15 8 26 20 26s20-11 20-26c0-16-7-25-20-25Zm0 9c9 0 14 7 14 17 0 11-6 19-14 19s-14-8-14-19c0-10 5-17 14-17Z" fill={hairColour} />}
      {hair === "hijab" && <path d="M30 62c8 12 26 15 41 4l5 18c-18 8-38 7-52-2Z" fill="#000" opacity=".12" />}
      {hair === "ghutra" && <g><path d="M31 40c1-13 8-20 19-20s18 7 19 20c-5-5-11-7-19-7s-14 2-19 7Z" fill={hairColour} /><path d="M31 35c5-6 11-8 19-8s14 2 19 8" fill="none" stroke="#1B1317" strokeWidth="3.5" /><path d="M31.5 30.5c5-5 11-7 18.5-7s13.5 2 18.5 7" fill="none" stroke="#1B1317" strokeWidth="2.5" /></g>}
      {glasses && <g fill="none" stroke="#251A1F" strokeWidth="1.8"><circle cx="43" cy="47" r="5.5" /><circle cx="57" cy="47" r="5.5" /><path d="M48.5 46.5c1-1 2-1 3 0" /></g>}
      {!glasses && <g fill="#251A1F"><circle cx="43.5" cy="47.5" r="1.5" /><circle cx="56.5" cy="47.5" r="1.5" /></g>}
      <path d="M45 57.5c3 2.5 7 2.5 10 0" fill="none" stroke={beard ? "#F0C9A4" : "#7A3B2A"} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
