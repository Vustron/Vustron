// stats/card.mjs
// CHANGED: the frame that every image of the README shares
import { readFileSync } from "node:fs"
import { drawSky } from "./sky.mjs"

export const WIDTH = 844

const FONT = readFileSync(
  new URL("./chakra-petch-600.woff2", import.meta.url),
).toString("base64")

// Small repeatable random numbers, so a quiet day draws the same picture
export const random = (seed) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}

export const round = (value) => Math.round(value * 100) / 100

const escapeText = (text) =>
  text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`)

export const text = (x, y, value, attributes = "") =>
  `<text x="${round(x)}" y="${round(y)}" ${attributes}>${escapeText(String(value))}</text>`

// CHANGED: the sky of the season moves behind the content of every card
export const card = ({
  theme,
  width = WIDTH,
  height,
  radius = 10,
  title,
  css,
  body,
  hasSky = true,
}) => {
  const sky = hasSky
    ? drawSky(theme, width, height, title.length * 10)
    : { css: "", body: "" }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img"><title>${escapeText(title)}</title><style>
@font-face{font-family:"Chakra Petch";font-weight:600;src:url(data:font/woff2;base64,${FONT})}
text{font:600 17px "Chakra Petch",sans-serif;fill:${theme.muted}}
.strong{fill:${theme.foreground}}
${theme.levels.map((color, level) => `.l${level}{fill:${color}}`).join("")}
${sky.css}
${css}
</style><clipPath id="frame"><rect width="${width}" height="${height}" rx="${radius}"/></clipPath><rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="${radius}" fill="${theme.background}" stroke="${theme.border}"/>
<g class="sky" clip-path="url(#frame)">${sky.body}</g>
${body}
</svg>
`
}
