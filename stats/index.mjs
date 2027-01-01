// stats/index.mjs
// CHANGED: redraws the images of the README from the current activity
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { drawEmailCard, drawGitHubCard, drawLinkedInCard } from "./contact.mjs"
import {
  drawActivity,
  drawHeader,
  drawHourCard,
  drawLanguageCard,
} from "./draw.mjs"
import { getActivity } from "./github.mjs"
import { pickerDrawings } from "./picker.mjs"
import { drawStackCard, drawStackMobileCard } from "./stack.mjs"
import { pickThemes } from "./theme.mjs"

const ROOT = new URL("../", import.meta.url)
const IMAGES = "assets/activity/"

const DRAWINGS = {
  signature: drawHeader,
  contributions: drawActivity,
  languages: drawLanguageCard,
  hours: drawHourCard,
  // CHANGED: these follow the season too
  email: drawEmailCard,
  linkedin: drawLinkedInCard,
  github: drawGitHubCard,
  stack: drawStackCard,
  "stack-mobile": drawStackMobileCard,
  ...pickerDrawings,
}

// CHANGED: the README follows the dates, and every theme has its own page
const PAGES = [
  { name: "normal", choice: "none" },
  { name: "halloween", choice: "halloween" },
  { name: "christmas", choice: "christmas" },
  { name: "newyear", choice: "newyear" },
]

const now = new Date()
const activity = await getActivity(process.env.GITHUB_LOGIN, now)

const drawImages = (folder, choice) =>
  Object.entries(pickThemes(now, choice)).flatMap(([mode, theme]) =>
    Object.entries(DRAWINGS).map(([name, draw]) => [
      `${folder}${name}-${mode}.svg`,
      draw(theme, activity, choice),
    ]),
  )

// CHANGED: a page is the README with the images and links of its folder
const readme = readFileSync(new URL("README.md", ROOT), "utf8")
const copyReadme = (name) =>
  readme
    .replace(
      "<!-- README.md -->",
      `<!-- themes/${name}.md, made by stats/index.mjs -->`,
    )
    .replaceAll(`./${IMAGES}`, `../${IMAGES}${name}/`)
    .replaceAll("./themes/", "./")

const files = [
  ...drawImages(IMAGES, "auto"),
  ...PAGES.flatMap(({ name, choice }) => [
    ...drawImages(`${IMAGES}${name}/`, choice),
    [`themes/${name}.md`, copyReadme(name)],
  ]),
]

mkdirSync(new URL("themes/", ROOT), { recursive: true })
PAGES.forEach(({ name }) =>
  mkdirSync(new URL(`${IMAGES}${name}/`, ROOT), { recursive: true }),
)
files.forEach(([name, content]) => writeFileSync(new URL(name, ROOT), content))
