// stats/index.mjs
// CHANGED: redraws the images of the README from the current activity
import { mkdirSync, writeFileSync } from "node:fs"
import {
  drawActivity,
  drawHeader,
  drawHourCard,
  drawLanguageCard,
} from "./draw.mjs"
import { getActivity } from "./github.mjs"
import { pickThemes } from "./theme.mjs"

const OUTPUT = new URL("../assets/activity/", import.meta.url)

const DRAWINGS = {
  signature: drawHeader,
  contributions: drawActivity,
  languages: drawLanguageCard,
  hours: drawHourCard,
}

const now = new Date()
const activity = await getActivity(process.env.GITHUB_LOGIN, now)

const files = Object.entries(pickThemes(now)).flatMap(([mode, theme]) =>
  Object.entries(DRAWINGS).map(([name, draw]) => [
    `${name}-${mode}.svg`,
    draw(theme, activity),
  ]),
)

mkdirSync(OUTPUT, { recursive: true })
files.forEach(([name, svg]) => writeFileSync(new URL(name, OUTPUT), svg))
