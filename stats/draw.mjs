// stats/draw.mjs
// CHANGED: draws the signature header and the activity cards as animated SVGs
import { readFileSync } from "node:fs"
import {
  DIGITS,
  SIGNATURE_CELLS,
  SIGNATURE_PATH,
  SIGNATURE_SIZE,
  STROKES,
} from "./shapes.mjs"

const WIDTH = 844
const CENTER = WIDTH / 2
const CELL = 11
const CALENDAR_PITCH = 15

const FONT = readFileSync(
  new URL("./chakra-petch-600.woff2", import.meta.url),
).toString("base64")

// Small repeatable random numbers, so a quiet day draws the same picture
const random = (seed) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}

const round = (value) => Math.round(value * 100) / 100

const shuffle = (items) =>
  items
    .map((item, index) => ({ item, at: random(index + 7) }))
    .sort((a, b) => a.at - b.at)
    .map(({ item }) => item)

const escapeText = (text) =>
  text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`)

const number = (value) => value.toLocaleString("en-US")

const card = ({ theme, height, title, css, body }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${height}" viewBox="0 0 ${WIDTH} ${height}" role="img"><title>${escapeText(title)}</title><style>
@font-face{font-family:"Chakra Petch";font-weight:600;src:url(data:font/woff2;base64,${FONT})}
text{font:600 17px "Chakra Petch",sans-serif;fill:${theme.muted}}
.strong{fill:${theme.foreground}}
${theme.levels.map((color, level) => `.l${level}{fill:${color}}`).join("")}
${css}
</style><rect x=".5" y=".5" width="${WIDTH - 1}" height="${height - 1}" rx="10" fill="${theme.background}" stroke="${theme.border}"/>
${body}
</svg>
`

const text = (x, y, value, attributes = "") =>
  `<text x="${round(x)}" y="${round(y)}" ${attributes}>${escapeText(String(value))}</text>`

const cellAt = (size, attributes) =>
  `<rect x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" rx="2" ${attributes}/>`

// Places every day of the last year on the chart, around the middle of a stage
const layCalendar = (days, middle) => {
  const columns = days.at(-1).column + 1
  const left = CENTER - ((columns - 1) * CALENDAR_PITCH) / 2
  return days.map((day) => ({
    ...day,
    x: left + day.column * CALENDAR_PITCH,
    y: middle + (day.row - 3) * CALENDAR_PITCH,
  }))
}

// How far a cell swings off the straight line while it flies
const getSwing = (index) => {
  const angle = random(index + 90) * Math.PI * 2
  const reach = 30 + random(index + 50) * 60
  return `--u:${round(Math.cos(angle) * reach)}px;--v:${round(Math.sin(angle) * reach)}px`
}

const HEADER_HEIGHT = 320
const SIGNATURE_WIDTH = 660
// When the brush starts, and how long it needs to cross the signature
const BRUSH_START = 3.9
const BRUSH_TIME = 1.6

export const drawHeader = (theme, { days }) => {
  const scale = SIGNATURE_WIDTH / SIGNATURE_SIZE.width
  const left = (WIDTH - SIGNATURE_WIDTH) / 2
  const top = (HEADER_HEIGHT - SIGNATURE_SIZE.height * scale) / 2
  const rows = SIGNATURE_CELLS.trim().split("\n")
  const columns = Math.max(...rows.map((row) => row.length))
  const pitch = SIGNATURE_WIDTH / columns
  const targets = shuffle(
    rows.flatMap((line, row) =>
      [...line].flatMap((level, column) =>
        level === "." ? [] : [{ column, row, level }],
      ),
    ),
  )

  const cells = layCalendar(days, HEADER_HEIGHT / 2).map((day, index) => {
    const target = targets[index]
    const x = target ? left + (target.column + 0.5) * pitch : day.x
    const y = target ? top + (target.row + 0.5) * pitch : day.y
    const leaves = target
      ? BRUSH_START + (target.column / columns) * BRUSH_TIME
      : 1.3
    const level = target?.level ?? day.level
    return cellAt(
      CELL,
      `class="c" style="--x:${round(day.x)}px;--y:${round(day.y)}px;--p:${round(x)}px;--q:${round(y)}px;--a:${theme.levels[day.level]};--b:${theme.levels[level]};${getSwing(index)};--i:${round(day.column * 0.012)}s;--d:${round(1.3 + random(index) * 0.7)}s;--o:${round(leaves)}s"`,
    )
  })

  const strokes = STROKES.map(
    ({ path, width }, index) =>
      `<path d="${path}" pathLength="1" stroke-width="${width}" style="--d:${round(BRUSH_START + index * 0.11)}s"/>`,
  )

  return card({
    theme,
    height: HEADER_HEIGHT,
    title: "Signature of Vustron",
    css: `.c{opacity:0}
#strokes path{fill:none;stroke:#fff;stroke-linejoin:round;stroke-dasharray:1.02}
@media (prefers-reduced-motion:no-preference){
.c{opacity:1;fill:var(--b);translate:var(--p) var(--q);scale:${round((pitch * 0.82) / CELL)};animation:show .4s var(--i) backwards,fly 1.5s cubic-bezier(.6,0,.2,1) var(--d) backwards,swing 1.5s ease-in-out var(--d),leave .25s ease-in var(--o) forwards}
#strokes path{animation:paint .26s cubic-bezier(.5,0,.3,1) var(--d) backwards}}
@keyframes show{from{opacity:0}}
@keyframes fly{from{translate:var(--x) var(--y);scale:1;fill:var(--a)}}
@keyframes swing{50%{transform:translate(var(--u),var(--v)) rotate(90deg)}}
@keyframes leave{to{scale:0;opacity:0}}
@keyframes paint{from{stroke-dashoffset:1.02}}`,
    body: `${cells.join("")}
<g transform="translate(${left} ${round(top)}) scale(${scale})"><mask id="strokes" maskUnits="userSpaceOnUse" x="-40" y="-40" width="1080" height="460">${strokes.join("")}</mask><g mask="url(#strokes)"><path class="l3" d="${SIGNATURE_PATH}"/></g></g>`,
  })
}

// The digits of the portfolio with every cell split in four
const DIGIT_PITCH = 9
const layNumber = (value, middle) => {
  const digits = [...String(value)]
  const width = (digits.length * 12 - 2) * DIGIT_PITCH
  const left = CENTER - width / 2 + DIGIT_PITCH / 2
  const points = digits.flatMap((digit, index) =>
    DIGITS[digit].split("/").flatMap((line, row) =>
      [...line].flatMap((mark, column) =>
        mark === "."
          ? []
          : [0, 1, 2, 3].map((part) => ({
              x: left + (index * 12 + column * 2 + (part % 2)) * DIGIT_PITCH,
              y: middle + (row * 2 + (part >> 1) - 6.5) * DIGIT_PITCH,
            })),
      ),
    ),
  )
  return { width, points: shuffle(points) }
}

// Cells that the number does not need float beside it
const layLoose = (index, width, middle) => {
  const room = CENTER - width / 2 - 60
  const distance = 30 + random(index + 400) * room
  return {
    x: index % 2 ? distance : WIDTH - distance,
    y: middle + (random(index + 800) - 0.5) * 150,
  }
}

const STAGE_MIDDLE = 116
const ACTIVITY_HEIGHT = 436

const layShape = (value, order) => {
  const { width, points } = layNumber(value, STAGE_MIDDLE)
  return new Map(
    order.map((day, index) => [
      day.date,
      points[index]
        ? { ...points[index], scale: 0.73, level: 2 + (index % 3) }
        : {
            ...layLoose(index, width, STAGE_MIDDLE),
            scale: 0.3,
            level: day.level || 1,
          },
    ]),
  )
}

const getMonths = (days) =>
  days
    .filter(({ date }) => date.endsWith("-01"))
    .filter(({ column }) => column > 0 && column < 51)
    .map(({ date, x }) =>
      text(
        x,
        48,
        new Date(date).toLocaleString("en-US", {
          month: "short",
          timeZone: "UTC",
        }),
        `text-anchor="middle"`,
      ),
    )

const getLegend = () => {
  const y = 206
  const cells = [0, 1, 2, 3, 4].map(
    (level) =>
      `<g transform="translate(${CENTER - 32 + level * 16} ${y - 6})">${cellAt(CELL, `class="l${level}"`)}</g>`,
  )
  return `${text(CENTER - 48, y, "Less", `text-anchor="end"`)}${cells.join("")}${text(CENTER + 48, y, "More")}`
}

const pluralize = (value, unit) =>
  `${number(value)} ${unit}${value === 1 ? "" : "s"}`

export const drawActivity = (theme, activity) => {
  const days = layCalendar(activity.days, STAGE_MIDDLE)
  const order = [...shuffle(days)].sort((a, b) => b.level - a.level)
  const year = layShape(activity.lastYear, order)
  const streak = layShape(activity.streak.longest, order)

  const cells = days.map((day, index) => {
    const first = year.get(day.date)
    const second = streak.get(day.date)
    return cellAt(
      CELL,
      `class="c" style="--x:${round(day.x)}px;--y:${round(day.y)}px;--a:${theme.levels[day.level]};--p:${round(first.x)}px;--q:${round(first.y)}px;--s:${first.scale};--b:${theme.levels[first.level]};--m:${round(second.x)}px;--n:${round(second.y)}px;--t:${second.scale};--e:${theme.levels[second.level]};${getSwing(index)};--d:${round(day.column * 0.008 + random(index) * 0.35)}s"`,
    )
  })

  const figures = [
    ["Last 12 months", number(activity.lastYear)],
    ["All time", number(activity.allTime)],
    ["Current streak", pluralize(activity.streak.current, "day")],
    ["Longest streak", pluralize(activity.streak.longest, "day")],
    ["Commits", number(activity.commits)],
    ["Pull requests", number(activity.pullRequests)],
    ["Issues", number(activity.issues)],
    ["Stars", number(activity.stars)],
  ].map(([label, value], index) => {
    const x = 34 + (index % 4) * 200
    const y = 282 + Math.floor(index / 4) * 88
    return `${text(x, y, value, `class="strong big"`)}${text(x, y + 26, label)}`
  })

  return card({
    theme,
    height: ACTIVITY_HEIGHT,
    title: `${number(activity.lastYear)} contributions in the last 12 months`,
    css: `.big{font-size:32px}
.c{translate:var(--x) var(--y);fill:var(--a)}
.two,.three{opacity:0}
@media (prefers-reduced-motion:no-preference){
.c{animation:trip 20s cubic-bezier(.6,0,.2,1) var(--d) infinite,swing 20s ease-in-out var(--d) infinite}
.one{animation:one 20s infinite}.two{animation:two 20s infinite}.three{animation:three 20s infinite}}
@keyframes trip{0%,30%,100%{translate:var(--x) var(--y);scale:1;fill:var(--a)}38%,60%{translate:var(--p) var(--q);scale:var(--s);fill:var(--b)}68%,90%{translate:var(--m) var(--n);scale:var(--t);fill:var(--e)}98%{translate:var(--x) var(--y);scale:1;fill:var(--a)}}
@keyframes swing{0%,30%,38%,60%,68%,90%,98%,100%{transform:none}34%,64%,94%{transform:translate(var(--u),var(--v)) rotate(90deg)}}
@keyframes one{0%,29%{opacity:1}31%,97%{opacity:0}100%{opacity:1}}
@keyframes two{0%,37%{opacity:0}40%,59%{opacity:1}61%,100%{opacity:0}}
@keyframes three{0%,67%{opacity:0}70%,89%{opacity:1}91%,100%{opacity:0}}`,
    body: `<g class="one">${getMonths(days).join("")}${getLegend()}</g>
<g class="two">${text(CENTER, 212, "contributions in the last 12 months", `text-anchor="middle"`)}</g>
<g class="three">${text(CENTER, 212, "days in a row, my longest streak", `text-anchor="middle"`)}</g>
<path d="M34 236H${WIDTH - 34}" stroke="${theme.border}"/>
${figures.join("")}
${cells.join("")}`,
  })
}

// A light that runs over the filled cells, column by column
const WAVE = `@media (prefers-reduced-motion:no-preference){.w{animation:wave 6s var(--d) infinite}}`
const getWave = (theme) =>
  `${WAVE}@keyframes wave{0%,14%,100%{fill:${theme.levels[3]}}5%{fill:${theme.levels[4]}}}`

const LANGUAGE_COUNT = 6
const BAR_CELLS = 11

const drawLanguages = (title, languages, left) => {
  const top = languages.slice(0, LANGUAGE_COUNT)
  const most = Math.max(...top.map(({ value }) => value))
  const rows = top.map(({ name, value }, row) => {
    const y = 92 + row * 32
    const filled = Math.max(1, Math.round((value / most) * BAR_CELLS))
    const cells = Array.from(
      { length: BAR_CELLS },
      (_, column) =>
        `<g transform="translate(${left + 162 + column * CALENDAR_PITCH} ${y - 6})">${cellAt(CELL, column < filled ? `class="l3 w" style="--d:${round(column * 0.06 + row * 0.1)}s"` : `class="l0"`)}</g>`,
    )
    return `${text(left, y, name, `class="strong"`)}${cells.join("")}${text(left + 360, y, number(value), `text-anchor="end"`)}`
  })
  return `${text(left, 50, title)}${rows.join("")}`
}

export const drawLanguageCard = (theme, activity) =>
  card({
    theme,
    height: 284,
    title: "Top languages by repository and by commit",
    css: getWave(theme),
    body: `${drawLanguages("Repositories", activity.languagesByRepository, 34)}${drawLanguages("Commits, last 12 months", activity.languagesByCommit, 450)}`,
  })

const HOUR_CELLS = 9
const HOUR_LABELS = { 0: "12 AM", 6: "6 AM", 12: "12 PM", 18: "6 PM" }

const formatHour = (hour) => `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`

export const drawHourCard = (theme, { hours }) => {
  const most = Math.max(...hours, 1)
  const peak = hours.indexOf(most)
  const columns = hours.map((value, hour) => {
    const x = 54 + hour * 32
    // An hour with at least one commit always shows a cell
    const filled = value && Math.max(1, Math.round((value / most) * HOUR_CELLS))
    const cells = Array.from(
      { length: HOUR_CELLS },
      (_, row) =>
        `<rect x="${x - 13}" y="${214 - row * 15}" width="26" height="${CELL}" rx="2" ${row < filled ? `class="l3 w" style="--d:${round(hour * 0.07)}s"` : `class="l0"`}/>`,
    )
    const label = HOUR_LABELS[hour]
    return `${cells.join("")}${label ? text(x - 13, 252, label) : ""}`
  })
  return card({
    theme,
    height: 276,
    title: `Commits by hour of day, most at ${formatHour(peak)}`,
    css: getWave(theme),
    body: `${text(41, 50, "Commits by hour, UTC+8, last 12 months")}${text(WIDTH - 41, 50, `Most at ${formatHour(peak)}: ${number(most)}`, `class="strong" text-anchor="end"`)}${columns.join("")}`,
  })
}
