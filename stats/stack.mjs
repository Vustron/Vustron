// stats/stack.mjs
// CHANGED: draws the tech tree in the colors of the season. The light travels
// through it in the same order as before
import { readFileSync } from "node:fs"
import { card, round, text } from "./card.mjs"

const ICONS = JSON.parse(
  readFileSync(new URL("./icons.json", import.meta.url), "utf8"),
)

const HEIGHT = 732
const LOOP = 12
// Seconds that the light needs from one box to the next
const STEP = 1

const ROWS = {
  main: 48,
  tools: 180,
  runtimes: 288,
  others: 386,
  data: 506,
  shipping: 632,
}

// at: the second in the loop when the light reaches the box
const BOXES = [
  { x: 38, width: 113, row: "main", at: 0, icons: ["TypeScript"] },
  { x: 202, width: 113, row: "main", at: 1, icons: ["React"] },
  { x: 366, width: 113, row: "main", at: 2, icons: ["Inertia.js"] },
  { x: 530, width: 113, row: "main", at: 1, icons: ["Laravel"] },
  { x: 693, width: 113, row: "main", at: 0, icons: ["PHP"] },
  { x: 20, width: 150, row: "tools", at: 1, icons: ["JavaScript", "Vue.js"] },
  { x: 184, width: 150, row: "tools", at: 2, icons: ["Next.js", "Expo"] },
  { x: 347, width: 150, row: "tools", at: 3, icons: ["Vite", "Tailwind CSS"] },
  { x: 511, width: 150, row: "tools", at: 2, icons: ["Spatie", "Pest"] },
  { x: 674, width: 150, row: "tools", at: 1, icons: ["PHPStan", "Rector"] },
  {
    x: 20,
    width: 258,
    row: "runtimes",
    at: 2,
    icons: ["Node.js", "Bun", "Deno"],
  },
  {
    x: 308,
    width: 516,
    row: "runtimes",
    at: 3,
    icons: [
      "Hono",
      "Drizzle ORM",
      "Vitest",
      "Playwright",
      "Biome",
      "Framer Motion",
    ],
  },
  { x: 20, width: 77, row: "others", at: 5, isSource: true, icons: ["Dart"] },
  { x: 122, width: 76, row: "others", at: 6, icons: ["Flutter"] },
  { x: 219, width: 76, row: "others", at: 5, isSource: true, icons: ["Java"] },
  {
    x: 321,
    width: 152,
    row: "others",
    at: 6,
    icons: ["Spring Boot", "Gradle"],
  },
  {
    x: 494,
    width: 76,
    row: "others",
    at: 5,
    isSource: true,
    icons: ["Python"],
  },
  {
    x: 596,
    width: 228,
    row: "others",
    at: 6,
    icons: ["FastAPI", "scikit-learn", "Jupyter"],
  },
  {
    x: 20,
    width: 804,
    row: "data",
    at: 8,
    icons: [
      "MySQL",
      "PostgreSQL",
      "SQLite",
      "Turso",
      "Redis",
      "Upstash",
      "Firebase",
      "ImageKit",
    ],
  },
  {
    x: 20,
    width: 390,
    row: "shipping",
    at: 9.5,
    icons: ["Hostinger", "Docker", "GitHub Actions", "Vercel", "Google Cloud"],
  },
  {
    x: 434,
    width: 390,
    row: "shipping",
    at: 9.5,
    icons: ["Git", "GitHub", "VS Code", "PowerShell", "Figma"],
  },
]

// from and to are the ends of a wire, in the direction of the light
const WIRES = [
  { from: [151, 100], to: [202, 100], at: 0, isMain: true },
  { from: [315, 100], to: [366, 100], at: 1, isMain: true },
  { from: [530, 100], to: [479, 100], at: 1, isMain: true },
  { from: [693, 100], to: [643, 100], at: 0, isMain: true },
  { from: [94.5, 152], to: [94.5, 180], at: 0 },
  { from: [258.5, 152], to: [258.5, 180], at: 1 },
  { from: [422.5, 152], to: [422.5, 180], at: 2 },
  { from: [586.5, 152], to: [586.5, 180], at: 1 },
  { from: [749.5, 152], to: [749.5, 180], at: 0 },
  { from: [94.5, 260], to: [94.5, 288], at: 1 },
  { from: [278, 328], to: [308, 328], at: 2 },
  { from: [97, 426], to: [122, 426], at: 5 },
  { from: [295, 426], to: [321, 426], at: 5 },
  { from: [570, 426], to: [596, 426], at: 5 },
]

const LABELS = [
  [20, 30, "Main stack"],
  [20, 494, "Data and services"],
  [20, 620, "Shipping"],
  [434, 620, "Workspace"],
]

const drawIcon = (name, { x, y, size, delay }) => {
  const { viewBox, body } = ICONS[name]
  return `<g transform="translate(${round(x)} ${round(y)})"><g class="icon" style="--d:${round(delay)}s"><svg x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" viewBox="${viewBox}">${body}</svg></g></g>`
}

const drawBox = ({ x, width, row, at, isSource, icons }, isCompact) => {
  const isMain = row === "main"
  const y = ROWS[row]
  const height = isMain ? 104 : 80
  const size = (isMain ? 48 : 34) + (isCompact ? 12 : 0)
  const middle = isCompact ? height / 2 : isMain ? 42 : 30
  const gap = width / icons.length
  const items = icons.map((name, index) => {
    const center = x + gap * (index + 0.5)
    const label = text(
      center,
      y + (isMain ? 90 : 68),
      name,
      `class="${isMain ? "strong" : "small strong"}" text-anchor="middle"`,
    )
    const icon = drawIcon(name, {
      x: center,
      y: y + middle,
      size,
      delay: at + index * 0.09,
    })
    return icon + (isCompact ? "" : label)
  })
  const look = isMain ? "main" : isSource ? "source" : "plain"
  return `<rect class="box ${look}" x="${x}" y="${y}" width="${width}" height="${height}" rx="6"/><rect class="lit" style="--d:${at}s" x="${x}" y="${y}" width="${width}" height="${height}" rx="6"/>${items.join("")}`
}

const drawWire = ({ from, to, at, isMain }) =>
  `<path class="wire" d="M${from}L${to}" stroke-width="${isMain ? 3 : 2}"/><circle class="pulse" r="4" style="--x:${from[0]}px;--y:${from[1]}px;--p:${to[0]}px;--q:${to[1]}px;--d:${at + STEP * 0.4}s"/>`

const getShare = (seconds) => round((seconds / LOOP) * 100)

const drawStack = (theme, isCompact) => {
  const { background, foreground, levels } = theme
  const mix = (color, share) =>
    `color-mix(in oklab,${background},${color} ${share}%)`
  return card({
    theme,
    height: HEIGHT,
    title: "Tech tree",
    css: `.small{font-size:12.5px}
svg{color:${foreground}}
.box{stroke-width:2;fill:${mix(foreground, 7)};stroke:transparent}
.main{fill:${mix(levels[2], 26)};stroke:${levels[3]}}
.source{fill:${mix(levels[2], 14)};stroke:${levels[2]}}
.wire{stroke:${mix(levels[3], 60)}}
.lit{fill:${mix(levels[3], 38)};stroke:${theme.mode === "dark" ? levels[4] : levels[3]};stroke-width:3;opacity:0}
.pulse{fill:${levels[4]};opacity:0}
@media (prefers-reduced-motion:no-preference){
.lit{animation:lit ${LOOP}s ease-out var(--d) infinite}
.icon{animation:hop ${LOOP}s ease-in-out var(--d) infinite}
.pulse{animation:pulse ${LOOP}s linear var(--d) infinite}}
@keyframes lit{0%{opacity:0}${getShare(0.2)}%,${getShare(0.9)}%{opacity:1}${getShare(1.9)}%,100%{opacity:0}}
@keyframes hop{0%,${getShare(0.7)}%,100%{transform:none}${getShare(0.25)}%{transform:translateY(-3px) scale(1.24)}}
@keyframes pulse{0%{opacity:1;translate:var(--x) var(--y)}${getShare(STEP * 0.6)}%{opacity:1;translate:var(--p) var(--q)}${getShare(STEP * 0.62)}%,100%{opacity:0;translate:var(--p) var(--q)}}`,
    body: `${WIRES.map(drawWire).join("")}${BOXES.map((box) => drawBox(box, isCompact)).join("")}${isCompact ? "" : LABELS.map((label) => text(...label)).join("")}`,
  })
}

export const drawStackCard = (theme) => drawStack(theme, false)
// Phones get larger icons without names
export const drawStackMobileCard = (theme) => drawStack(theme, true)
