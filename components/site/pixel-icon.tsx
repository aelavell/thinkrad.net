/**
 * Small 8 x 8 pixel icons for list items, drawn in the cabinet's cyan. They're decorative
 * (aria-hidden) and replace the old ">" bullets, which looked like links.
 */
const ICONS = {
  key: ["........", ".##.....", "#..#####", "#..#.#.#", ".##.....", "........", "........", "........"],
  coin: ["..####..", ".#....#.", "#..##..#", "#..#...#", "#...#..#", "#..##..#", ".#....#.", "..####.."],
  headset: ["..####..", ".#....#.", "#......#", "#......#", "##....##", "##....##", "##....##", "........"],
  film: ["########", "#.#..#.#", "########", "#......#", "#......#", "########", "#.#..#.#", "########"],
  phone: ["..####..", ".#....#.", ".#....#.", ".#....#.", ".#....#.", ".#.##.#.", ".#....#.", "..####.."],
  prism: ["...##...", "...##...", "..#..#..", "..#..#..", ".#....#.", ".#....#.", "########", "........"],
  bolt: ["....##..", "...##...", "..##....", ".######.", "....##..", "...##...", "..##....", ".##....."],
  wrench: [".....#.#", ".....###", "....###.", "...###..", "..###...", ".###....", "###.....", ".#......"],
  image: ["########", "#......#", "#.##...#", "#.##...#", "#....#.#", "#...####", "########", "........"],
  heart: ["........", ".##..##.", "########", "########", ".######.", "..####..", "...##...", "........"],
  team: [".##..##.", ".##..##.", "........", "###..###", "###..###", "###..###", "........", "........"],
  book: ["........", "###..###", "#..##..#", "#..##..#", "#..##..#", "#..##..#", "###..###", "........"],
  trophy: ["########", "#.####.#", ".######.", "..####..", "...##...", "...##...", "..####..", ".######."],
  star: ["...##...", "...##...", "########", ".######.", "..####..", ".##..##.", ".#....#.", "........"],
  rocket: ["...##...", "..####..", "..#..#..", "..####..", "..####..", ".######.", "##.##.##", "...##..."],
  chip: ["..#..#..", ".######.", "##....##", ".#.##.#.", ".#.##.#.", "##....##", ".######.", "..#..#.."],
  goggles: ["........", "#......#", "########", "#..##..#", "#..##..#", "###..###", "........", "........"],
  medkit: ["..####..", "..#..#..", "########", "#..##..#", "#.####.#", "#..##..#", "########", "........"],
  diamond: ["...##...", "..####..", ".######.", "########", ".######.", "..####..", "...##...", "........"],
} as const;

export type PixelIconName = keyof typeof ICONS;

/** Picks an icon from what the item says; anything unknown gets the diamond. */
const RULES: [RegExp, PixelIconName][] = [
  [/workshop|training/i, "team"],
  [/course|curriculum/i, "book"],
  [/hackathon/i, "trophy"],
  [/mentor/i, "star"],
  [/sign-in|account|log ?in/i, "key"],
  [/payment/i, "coin"],
  [/\b(ar|xr|vr)\b|headset/i, "headset"],
  [/video|animation|editor|film/i, "film"],
  [/\b(ios|android|phone|codebase)\b|app build/i, "phone"],
  [/graphic|shader|glsl|metal|filter/i, "prism"],
  [/real-time|realtime|pushed|speed/i, "bolt"],
  [/rescue|repair|\bfix/i, "wrench"],
  [/gif|still|photo|image/i, "image"],
  [/community/i, "heart"],
];

export const iconFor = (text: string): PixelIconName => RULES.find(([re]) => re.test(text))?.[1] ?? "diamond";

/** "Ways to work together" gets its own set, so each offer reads differently from the pillar bullets. */
const OFFER_RULES: [RegExp, PixelIconName][] = [
  [/app build/i, "rocket"],
  [/graphic|engine/i, "chip"],
  [/\b(ar|xr|vr)\b/i, "goggles"],
  [/rescue/i, "medkit"],
];

export const offerIconFor = (title: string): PixelIconName => OFFER_RULES.find(([re]) => re.test(title))?.[1] ?? iconFor(title);

/** Each row's filled runs as rects, so the icon stays crisp at any size. */
function runs(rows: readonly string[]) {
  const out: { x: number; y: number; w: number }[] = [];
  rows.forEach((row, y) => {
    for (const m of row.matchAll(/#+/g)) out.push({ x: m.index ?? 0, y, w: m[0].length });
  });
  return out;
}

export function PixelIcon({ name, className }: { name: PixelIconName; className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 8 8" className={className ? `px-icon ${className}` : "px-icon"} data-icon={name}>
      {runs(ICONS[name]).map((r) => (
        <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height={1} fill="currentColor" />
      ))}
    </svg>
  );
}
