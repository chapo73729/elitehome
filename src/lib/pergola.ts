export const PERGOLA_WIDTHS = [300, 360, 420, 480, 540] as const;
export const PERGOLA_DEPTHS = [300, 350, 400] as const;

export const PERGOLA_FINISHES = {
  graphite: { label: "Graphite", swatch: "#363b3d", color: 0x383c3e, surcharge: 0 },
  sable: { label: "Sable", swatch: "#baa98e", color: 0xbca98d, surcharge: 190 },
  blanc: { label: "Blanc minéral", swatch: "#e2e2d9", color: 0xdddcd2, surcharge: 150 },
} as const;

export type PergolaFinish = keyof typeof PERGOLA_FINISHES;
export type PergolaConfig = {
  width: typeof PERGOLA_WIDTHS[number];
  depth: typeof PERGOLA_DEPTHS[number];
  finish: PergolaFinish;
  led: boolean;
  screen: boolean;
};

export const DEFAULT_PERGOLA: PergolaConfig = {
  width: 420,
  depth: 350,
  finish: "graphite",
  led: true,
  screen: false,
};

export const SCREEN_LIMIT = 420;
export const PERGOLA_PATH = "/fr/atelier";

const euro = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

export function formatEstimate(amount: number) {
  return euro.format(amount);
}

export function metres(cm: number) {
  return `${(cm / 100).toLocaleString("fr-FR", { minimumFractionDigits: 2 })} m`;
}

export function readPergolaConfig(value: unknown): PergolaConfig | null {
  if (!value || typeof value !== "object") return null;
  const { width, depth, finish, led, screen } = value as Record<string, unknown>;
  if (
    !PERGOLA_WIDTHS.some(option => option === width) ||
    !PERGOLA_DEPTHS.some(option => option === depth) ||
    typeof finish !== "string" || !Object.hasOwn(PERGOLA_FINISHES, finish) ||
    typeof led !== "boolean" || typeof screen !== "boolean"
  ) return null;

  const config = { width, depth, finish, led, screen } as PergolaConfig;
  return config.screen && config.width > SCREEN_LIMIT ? null : config;
}

export function pergolaFromQuery(params: URLSearchParams): PergolaConfig | null {
  const led = params.get("eclairage");
  const screen = params.get("store");
  if (!["0", "1"].includes(led ?? "") || !["0", "1"].includes(screen ?? "")) return null;
  return readPergolaConfig({
    width: Number(params.get("largeur")),
    depth: Number(params.get("profondeur")),
    finish: params.get("finition"),
    led: led === "1",
    screen: screen === "1",
  });
}

export function pergolaPath(config: PergolaConfig) {
  const params = new URLSearchParams({
    largeur: String(config.width),
    profondeur: String(config.depth),
    finition: config.finish,
    eclairage: config.led ? "1" : "0",
    store: config.screen ? "1" : "0",
  });
  return `${PERGOLA_PATH}?${params}`;
}

export function summarizePergola(config: PergolaConfig) {
  const doubles = config.width > SCREEN_LIMIT;
  const finish = PERGOLA_FINISHES[config.finish];
  const structure = 6800 + (config.width - 300) * 9 + (config.depth - 300) * 8 + (doubles ? 980 : 0);
  return {
    reference: `TRV-${config.width}-${config.depth}-${config.finish.slice(0, 2).toUpperCase()}-${config.led ? "L" : "0"}${config.screen ? "S" : "0"}`,
    dimensions: `${metres(config.width)} × ${metres(config.depth)}`,
    finish: finish.label,
    bays: doubles ? 2 : 1,
    total: structure + finish.surcharge + (config.led ? 690 : 0) + (config.screen ? 1240 : 0),
  };
}
