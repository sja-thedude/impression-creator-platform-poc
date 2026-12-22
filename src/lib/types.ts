export type Locale = "en" | "ar";
export type Localised = { en: string; ar: string };
/** Seeded content is bilingual. Anything a person types stays as they typed it. */
export type Text = string | Localised;

export const NICHES = ["food", "beauty", "tech", "travel", "fitness", "family", "fashion", "home"] as const;
export type Niche = (typeof NICHES)[number];

export const MARKETS = ["uae", "ksa", "lebanon", "egypt", "kuwait", "india"] as const;
export type Market = (typeof MARKETS)[number];

export const LANGUAGES = ["ar", "en", "hi"] as const;
export type Language = (typeof LANGUAGES)[number];

export const FORMATS = ["short", "long", "stories", "photo"] as const;
export type Format = (typeof FORMATS)[number];

export const AGES = ["18-24", "25-34", "35-44", "45+"] as const;
export type AgeBand = (typeof AGES)[number];

export const TONES = ["warm", "playful", "expert", "cinematic", "honest", "premium"] as const;
export type Tone = (typeof TONES)[number];

export const OBJECTIVES = ["awareness", "consideration", "sales"] as const;
export type Objective = (typeof OBJECTIVES)[number];

export const TIERS = ["nano", "micro", "mid", "macro"] as const;
export type Tier = (typeof TIERS)[number];

export type Look = {
  hair: "short" | "bun" | "long" | "hijab" | "ghutra" | "curly" | "cap";
  skin: string;
  hairColour: string;
  garment: string;
  backdrop: string;
  beard?: boolean;
  glasses?: boolean;
};

export type Creator = {
  id: string;
  name: Localised;
  handle: string;
  city: Localised;
  niche: Niche;
  also: Niche[];
  formats: Format[];
  languages: Language[];
  tones: Tone[];
  followers: number;
  /** Average interactions divided by followers. */
  engagement: number;
  /** Sample fee in AED for one deliverable. */
  rate: number;
  markets: Partial<Record<Market, number>>;
  ages: Record<AgeBand, number>;
  /** Share of past paid posts that carried a clear ad label. */
  disclosureRate: number;
  look: Look;
};

export type Brief = {
  id: string;
  campaign: Text;
  brand: Text;
  product: Text;
  objective: Objective;
  niches: Niche[];
  markets: Market[];
  ages: AgeBand[];
  languages: Language[];
  formats: Format[];
  tones: Tone[];
  /** Total creator budget in AED. */
  budget: number;
  creatorsNeeded: number;
  keyMessage: Text;
  approvedClaims: Text[];
  bannedClaims: Text[];
  hashtag: string;
  startDate: string;
  endDate: string;
};
