export type SingleHueId =
  | "sky"
  | "emerald"
  | "amber"
  | "coral"
  | "violet"
  | "indigo"
  | "teal";

export type PaletteId = "official" | SingleHueId;

export interface PaletteTokens {
  canvas: string;
  surface: string;
  surfaceTonal: string;
  surfaceHover: string;
  border: string;
  obsidian: string;
  ink: string;
  inkSecondary: string;
  inkMuted: string;
  brand: string;
  brandHover: string;
  onBrand: string;
  brandContainer: string;
  onBrandContainer: string;
  brandVivid: string;
  brandBright: string;
  brandWash: string;
  brandRim: string;
  tertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  warning: string;
  warningContainer: string;
  onWarningContainer: string;
  critical: string;
  criticalContainer: string;
  onCriticalContainer: string;
}

export interface PaletteOption {
  id: PaletteId;
  label: string;
  swatch: string;
  light: PaletteTokens;
  dark: PaletteTokens;
}

export const SINGLE_HUE_OPTIONS: (PaletteOption & { id: SingleHueId })[] = [
  {
    id: "sky",
    label: "Electric Sky",
    swatch: "#3EB8FF",
    light: {
      canvas: "240 247 255",
      surface: "255 255 255",
      surfaceTonal: "226 240 254",
      surfaceHover: "202 229 255",
      border: "208 228 247",
      obsidian: "12 34 52",
      ink: "14 28 42",
      inkSecondary: "32 58 80",
      inkMuted: "88 114 136",
      brand: "56 182 255",
      brandHover: "24 166 248",
      onBrand: "10 30 46",
      brandContainer: "200 230 255",
      onBrandContainer: "10 30 46",
      brandVivid: "2 132 199",
      brandBright: "56 182 255",
      brandWash: "226 240 254",
      brandRim: "28 58 82",
      tertiary: "14 165 233",
      tertiaryContainer: "224 242 254",
      onTertiaryContainer: "12 74 110",
      warning: "56 189 248",
      warningContainer: "224 242 254",
      onWarningContainer: "12 74 110",
      critical: "3 105 161",
      criticalContainer: "186 230 253",
      onCriticalContainer: "8 47 73",
    },
    dark: {
      canvas: "5 11 18",
      surface: "11 20 31",
      surfaceTonal: "18 31 46",
      surfaceHover: "26 44 65",
      border: "32 54 78",
      obsidian: "19 39 58",
      ink: "240 248 255",
      inkSecondary: "172 198 222",
      inkMuted: "112 142 168",
      brand: "62 184 255",
      brandHover: "96 200 255",
      onBrand: "6 24 38",
      brandContainer: "18 48 72",
      onBrandContainer: "152 218 255",
      brandVivid: "56 189 248",
      brandBright: "140 213 255",
      brandWash: "16 38 56",
      brandRim: "62 184 255",
      tertiary: "125 211 252",
      tertiaryContainer: "16 48 72",
      onTertiaryContainer: "186 230 253",
      warning: "56 189 248",
      warningContainer: "16 44 68",
      onWarningContainer: "186 230 253",
      critical: "14 165 233",
      criticalContainer: "14 40 64",
      onCriticalContainer: "224 242 254",
    },
  },
  {
    id: "emerald",
    label: "Solar Mint",
    swatch: "#10B981",
    light: {
      canvas: "240 253 248",
      surface: "255 255 255",
      surfaceTonal: "220 250 238",
      surfaceHover: "196 244 226",
      border: "204 238 224",
      obsidian: "8 44 34",
      ink: "12 34 28",
      inkSecondary: "24 68 54",
      inkMuted: "82 120 106",
      brand: "16 185 129",
      brandHover: "5 150 105",
      onBrand: "4 36 26",
      brandContainer: "209 250 229",
      onBrandContainer: "6 78 59",
      brandVivid: "5 150 105",
      brandBright: "52 211 153",
      brandWash: "230 252 243",
      brandRim: "6 78 59",
      tertiary: "16 185 129",
      tertiaryContainer: "209 250 229",
      onTertiaryContainer: "6 78 59",
      warning: "52 211 153",
      warningContainer: "209 250 229",
      onWarningContainer: "6 78 59",
      critical: "4 120 87",
      criticalContainer: "167 243 208",
      onCriticalContainer: "6 78 59",
    },
    dark: {
      canvas: "5 14 11",
      surface: "10 24 19",
      surfaceTonal: "16 36 29",
      surfaceHover: "23 50 41",
      border: "28 60 49",
      obsidian: "16 44 35",
      ink: "240 253 248",
      inkSecondary: "172 214 198",
      inkMuted: "110 150 136",
      brand: "52 211 153",
      brandHover: "110 231 183",
      onBrand: "4 42 32",
      brandContainer: "10 62 47",
      onBrandContainer: "167 243 208",
      brandVivid: "52 211 153",
      brandBright: "110 231 183",
      brandWash: "12 46 36",
      brandRim: "52 211 153",
      tertiary: "52 211 153",
      tertiaryContainer: "10 62 47",
      onTertiaryContainer: "167 243 208",
      warning: "110 231 183",
      warningContainer: "14 58 46",
      onWarningContainer: "167 243 208",
      critical: "16 185 129",
      criticalContainer: "8 54 40",
      onCriticalContainer: "167 243 208",
    },
  },
  {
    id: "amber",
    label: "Solar Amber",
    swatch: "#F59E0B",
    light: {
      canvas: "255 250 240",
      surface: "255 255 255",
      surfaceTonal: "254 242 216",
      surfaceHover: "253 230 184",
      border: "245 226 188",
      obsidian: "52 30 6",
      ink: "38 24 8",
      inkSecondary: "78 50 16",
      inkMuted: "132 102 62",
      brand: "245 158 11",
      brandHover: "217 119 6",
      onBrand: "44 24 4",
      brandContainer: "254 243 199",
      onBrandContainer: "120 53 15",
      brandVivid: "217 119 6",
      brandBright: "251 191 36",
      brandWash: "255 248 228",
      brandRim: "120 53 15",
      tertiary: "245 158 11",
      tertiaryContainer: "254 243 199",
      onTertiaryContainer: "120 53 15",
      warning: "217 119 6",
      warningContainer: "254 243 199",
      onWarningContainer: "120 53 15",
      critical: "180 83 9",
      criticalContainer: "253 230 138",
      onCriticalContainer: "120 53 15",
    },
    dark: {
      canvas: "14 10 5",
      surface: "24 18 10",
      surfaceTonal: "36 27 15",
      surfaceHover: "50 38 22",
      border: "64 48 28",
      obsidian: "44 30 14",
      ink: "255 250 242",
      inkSecondary: "224 202 168",
      inkMuted: "160 136 104",
      brand: "251 191 36",
      brandHover: "252 211 77",
      onBrand: "42 24 4",
      brandContainer: "69 38 8",
      onBrandContainer: "253 230 138",
      brandVivid: "251 191 36",
      brandBright: "253 224 71",
      brandWash: "54 32 10",
      brandRim: "251 191 36",
      tertiary: "251 191 36",
      tertiaryContainer: "69 38 8",
      onTertiaryContainer: "253 230 138",
      warning: "245 158 11",
      warningContainer: "64 34 6",
      onWarningContainer: "253 230 138",
      critical: "217 119 6",
      criticalContainer: "58 28 6",
      onCriticalContainer: "254 243 199",
    },
  },
  {
    id: "coral",
    label: "Coral Surge",
    swatch: "#F43F5E",
    light: {
      canvas: "255 244 246",
      surface: "255 255 255",
      surfaceTonal: "255 228 233",
      surfaceHover: "255 208 218",
      border: "248 214 222",
      obsidian: "56 12 24",
      ink: "40 12 20",
      inkSecondary: "82 28 44",
      inkMuted: "138 84 98",
      brand: "244 63 94",
      brandHover: "225 29 72",
      onBrand: "255 255 255",
      brandContainer: "255 228 230",
      onBrandContainer: "136 19 55",
      brandVivid: "225 29 72",
      brandBright: "251 113 133",
      brandWash: "255 238 240",
      brandRim: "136 19 55",
      tertiary: "244 63 94",
      tertiaryContainer: "255 228 230",
      onTertiaryContainer: "136 19 55",
      warning: "251 113 133",
      warningContainer: "255 228 230",
      onWarningContainer: "136 19 55",
      critical: "190 18 60",
      criticalContainer: "254 205 211",
      onCriticalContainer: "136 19 55",
    },
    dark: {
      canvas: "15 7 10",
      surface: "26 13 18",
      surfaceTonal: "38 19 26",
      surfaceHover: "52 26 36",
      border: "68 34 46",
      obsidian: "48 18 28",
      ink: "255 245 247",
      inkSecondary: "226 184 196",
      inkMuted: "162 114 128",
      brand: "251 113 133",
      brandHover: "253 164 175",
      onBrand: "54 6 20",
      brandContainer: "76 12 32",
      onBrandContainer: "254 205 211",
      brandVivid: "251 113 133",
      brandBright: "253 164 175",
      brandWash: "58 10 24",
      brandRim: "251 113 133",
      tertiary: "251 113 133",
      tertiaryContainer: "76 12 32",
      onTertiaryContainer: "254 205 211",
      warning: "244 63 94",
      warningContainer: "68 10 28",
      onWarningContainer: "254 205 211",
      critical: "225 29 72",
      criticalContainer: "62 8 24",
      onCriticalContainer: "255 228 230",
    },
  },
  {
    id: "violet",
    label: "Ultraviolet",
    swatch: "#8B5CF6",
    light: {
      canvas: "246 243 255",
      surface: "255 255 255",
      surfaceTonal: "236 230 255",
      surfaceHover: "221 212 254",
      border: "224 216 250",
      obsidian: "32 16 68",
      ink: "24 14 48",
      inkSecondary: "56 36 102",
      inkMuted: "110 92 152",
      brand: "139 92 246",
      brandHover: "124 58 237",
      onBrand: "255 255 255",
      brandContainer: "237 233 254",
      onBrandContainer: "76 29 149",
      brandVivid: "124 58 237",
      brandBright: "167 139 250",
      brandWash: "242 238 255",
      brandRim: "76 29 149",
      tertiary: "139 92 246",
      tertiaryContainer: "237 233 254",
      onTertiaryContainer: "76 29 149",
      warning: "167 139 250",
      warningContainer: "237 233 254",
      onWarningContainer: "76 29 149",
      critical: "109 40 217",
      criticalContainer: "221 214 254",
      onCriticalContainer: "76 29 149",
    },
    dark: {
      canvas: "10 8 18",
      surface: "18 14 30",
      surfaceTonal: "28 22 46",
      surfaceHover: "40 31 64",
      border: "52 40 82",
      obsidian: "34 22 62",
      ink: "247 245 255",
      inkSecondary: "198 188 228",
      inkMuted: "134 120 170",
      brand: "167 139 250",
      brandHover: "196 181 253",
      onBrand: "30 12 66",
      brandContainer: "48 24 96",
      onBrandContainer: "221 214 254",
      brandVivid: "167 139 250",
      brandBright: "196 181 253",
      brandWash: "38 18 76",
      brandRim: "167 139 250",
      tertiary: "167 139 250",
      tertiaryContainer: "48 24 96",
      onTertiaryContainer: "221 214 254",
      warning: "139 92 246",
      warningContainer: "42 20 86",
      onWarningContainer: "221 214 254",
      critical: "124 58 237",
      criticalContainer: "38 18 76",
      onCriticalContainer: "237 233 254",
    },
  },
  {
    id: "indigo",
    label: "Cobalt Indigo",
    swatch: "#4F46E5",
    light: {
      canvas: "242 244 255",
      surface: "255 255 255",
      surfaceTonal: "226 232 255",
      surfaceHover: "206 216 254",
      border: "212 220 250",
      obsidian: "18 22 64",
      ink: "16 20 48",
      inkSecondary: "40 48 104",
      inkMuted: "96 104 156",
      brand: "79 70 229",
      brandHover: "67 56 202",
      onBrand: "255 255 255",
      brandContainer: "224 231 255",
      onBrandContainer: "49 46 129",
      brandVivid: "67 56 202",
      brandBright: "129 140 248",
      brandWash: "238 242 255",
      brandRim: "49 46 129",
      tertiary: "79 70 229",
      tertiaryContainer: "224 231 255",
      onTertiaryContainer: "49 46 129",
      warning: "99 102 241",
      warningContainer: "224 231 255",
      onWarningContainer: "49 46 129",
      critical: "55 48 163",
      criticalContainer: "199 210 254",
      onCriticalContainer: "49 46 129",
    },
    dark: {
      canvas: "8 10 20",
      surface: "14 17 34",
      surfaceTonal: "22 27 52",
      surfaceHover: "32 39 72",
      border: "44 52 92",
      obsidian: "26 32 68",
      ink: "244 246 255",
      inkSecondary: "188 196 236",
      inkMuted: "124 134 182",
      brand: "129 140 248",
      brandHover: "165 180 252",
      onBrand: "18 22 64",
      brandContainer: "38 44 108",
      onBrandContainer: "224 231 255",
      brandVivid: "129 140 248",
      brandBright: "165 180 252",
      brandWash: "30 36 88",
      brandRim: "129 140 248",
      tertiary: "129 140 248",
      tertiaryContainer: "38 44 108",
      onTertiaryContainer: "224 231 255",
      warning: "99 102 241",
      warningContainer: "34 40 96",
      onWarningContainer: "224 231 255",
      critical: "79 70 229",
      criticalContainer: "30 36 86",
      onCriticalContainer: "224 231 255",
    },
  },
  {
    id: "teal",
    label: "Ocean Teal",
    swatch: "#0D9488",
    light: {
      canvas: "240 253 252",
      surface: "255 255 255",
      surfaceTonal: "218 248 245",
      surfaceHover: "192 242 236",
      border: "200 236 232",
      obsidian: "10 46 44",
      ink: "12 36 35",
      inkSecondary: "24 72 68",
      inkMuted: "80 124 120",
      brand: "13 148 136",
      brandHover: "15 118 110",
      onBrand: "255 255 255",
      brandContainer: "204 251 241",
      onBrandContainer: "19 78 74",
      brandVivid: "15 118 110",
      brandBright: "45 212 191",
      brandWash: "230 252 249",
      brandRim: "19 78 74",
      tertiary: "13 148 136",
      tertiaryContainer: "204 251 241",
      onTertiaryContainer: "19 78 74",
      warning: "20 184 166",
      warningContainer: "204 251 241",
      onWarningContainer: "19 78 74",
      critical: "17 94 89",
      criticalContainer: "153 246 228",
      onCriticalContainer: "19 78 74",
    },
    dark: {
      canvas: "5 14 14",
      surface: "10 24 24",
      surfaceTonal: "16 38 38",
      surfaceHover: "22 52 52",
      border: "28 64 64",
      obsidian: "16 46 46",
      ink: "240 253 252",
      inkSecondary: "172 216 212",
      inkMuted: "110 152 148",
      brand: "45 212 191",
      brandHover: "94 234 212",
      onBrand: "6 42 40",
      brandContainer: "14 64 60",
      onBrandContainer: "153 246 228",
      brandVivid: "45 212 191",
      brandBright: "94 234 212",
      brandWash: "12 48 46",
      brandRim: "45 212 191",
      tertiary: "45 212 191",
      tertiaryContainer: "14 64 60",
      onTertiaryContainer: "153 246 228",
      warning: "20 184 166",
      warningContainer: "12 56 54",
      onWarningContainer: "153 246 228",
      critical: "13 148 136",
      criticalContainer: "10 50 48",
      onCriticalContainer: "204 251 241",
    },
  },
];

export const PALETTE_OPTIONS: PaletteOption[] = [
  {
    id: "official",
    label: "Official Multi-Color",
    swatch: "conic-gradient(from 45deg, #3EB8FF, #10B981, #F59E0B, #F43F5E, #8B5CF6, #3EB8FF)",
    light: SINGLE_HUE_OPTIONS[0].light,
    dark: SINGLE_HUE_OPTIONS[0].dark,
  },
  ...SINGLE_HUE_OPTIONS,
];

export const PALETTE_STORAGE_KEY = "gridpulse-palette";

export function getPaletteOption(id: PaletteId): PaletteOption {
  return PALETTE_OPTIONS.find((p) => p.id === id) ?? PALETTE_OPTIONS[0];
}

/** Shuffle 5 distinct M3E hues for the 5 views */
export function generateRandomViewPalettes<T extends string>(viewIds: readonly T[]): Record<T, SingleHueId> {
  const pool = SINGLE_HUE_OPTIONS.map((o) => o.id);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const map = {} as Record<T, SingleHueId>;
  viewIds.forEach((id, idx) => {
    map[id] = pool[idx % pool.length];
  });
  return map;
}

export function applyPaletteToDocument(id: SingleHueId | PaletteId, isDark: boolean) {
  if (typeof document === "undefined") return;
  const resolvedId = id === "official" ? "sky" : id;
  const opt = getPaletteOption(resolvedId);
  const t = isDark ? opt.dark : opt.light;
  const root = document.documentElement;
  root.style.setProperty("--canvas", t.canvas);
  root.style.setProperty("--surface", t.surface);
  root.style.setProperty("--surface-tonal", t.surfaceTonal);
  root.style.setProperty("--surface-hover", t.surfaceHover);
  root.style.setProperty("--border", t.border);
  root.style.setProperty("--obsidian", t.obsidian);
  root.style.setProperty("--ink", t.ink);
  root.style.setProperty("--ink-secondary", t.inkSecondary);
  root.style.setProperty("--ink-muted", t.inkMuted);
  root.style.setProperty("--brand", t.brand);
  root.style.setProperty("--brand-hover", t.brandHover);
  root.style.setProperty("--on-brand", t.onBrand);
  root.style.setProperty("--brand-container", t.brandContainer);
  root.style.setProperty("--on-brand-container", t.onBrandContainer);
  root.style.setProperty("--brand-vivid", t.brandVivid);
  root.style.setProperty("--brand-bright", t.brandBright);
  root.style.setProperty("--brand-wash", t.brandWash);
  root.style.setProperty("--brand-rim", t.brandRim);
  root.style.setProperty("--tertiary", t.tertiary);
  root.style.setProperty("--tertiary-container", t.tertiaryContainer);
  root.style.setProperty("--on-tertiary-container", t.onTertiaryContainer);
  root.style.setProperty("--warning", t.warning);
  root.style.setProperty("--warning-container", t.warningContainer);
  root.style.setProperty("--on-warning-container", t.onWarningContainer);
  root.style.setProperty("--critical", t.critical);
  root.style.setProperty("--critical-container", t.criticalContainer);
  root.style.setProperty("--on-critical-container", t.onCriticalContainer);
  root.dataset.palette = resolvedId;
}
