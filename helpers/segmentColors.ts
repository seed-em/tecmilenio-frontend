export const normalizeSegmentKey = (title?: string): string =>
  String(title || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const SEGMENT_COLOR_TABLE: ReadonlyArray<{ matches: readonly string[]; color: string }> = [
  {
    matches: ["profesional", "undergraduate"],
    color: "var(--color-verde-profesional-500, #a5e486)",
  },
  {
    matches: ["posgrado", "postgraduate"],
    color: "var(--color-verde-posgrados-500, #36d190)",
  },
  {
    matches: ["preparatoria", "prepatoria", "high school", "highschool"],
    color: "var(--color-naranja-preparatoria-500, #ff8c47)",
  },
  {
    matches: ["skilling center", "skilling-center", "skillingcenter"],
    color: "var(--color-azul-skilling-center-500, #6de4de)",
  },
];

export const getSegmentBgColor500 = (title?: string): string | undefined => {
  const key = normalizeSegmentKey(title);
  if (!key) return undefined;
  return SEGMENT_COLOR_TABLE.find(({ matches }) => matches.some((m) => key.includes(m)))?.color;
};

const NEUTRAL_HEX = new Set(["#000000", "#ffffff", "#fff", "#fcfcfc", "#f3f3f3"]);
const RGB_PATTERN = /rgba?\((\s*\d+\s*),(\s*\d+\s*),(\s*\d+\s*)(?:,\s*(\d+(?:\.\d+)?)\s*)?\)/;
const NEUTRAL_CHANNEL_THRESHOLD = 243;

export const isNeutralBgColor = (color?: string): boolean => {
  const val = String(color || "").trim().toLowerCase();
  if (!val) return true;
  if (val === "transparent") return true;
  if (NEUTRAL_HEX.has(val)) return true;

  const rgb = RGB_PATTERN.exec(val);
  if (!rgb) return false;

  const channels = [rgb[1], rgb[2], rgb[3]].map((c) => Number.parseInt(c.trim(), 10));
  if (!channels.every((n) => Number.isFinite(n))) return false;
  return channels.every((n) => n >= NEUTRAL_CHANNEL_THRESHOLD);
};

export const withSegmentBgColor = <T extends { title?: string; backgroundColor?: string }>(
  item: T
): T => {
  const autoBg = getSegmentBgColor500(item.title);
  if (!autoBg) return item;
  if (item.backgroundColor && !isNeutralBgColor(item.backgroundColor)) return item;
  return { ...item, backgroundColor: autoBg };
};
