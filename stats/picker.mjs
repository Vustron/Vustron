// stats/picker.mjs
// CHANGED: the theme menu of the portfolio (theme-menu.tsx) as buttons. A README
// can't run scripts, so every button links to a page in its theme
import { card, text } from "./card.mjs"
import { defineSprites, placeSprite } from "./sprites.mjs"

const WIDTH = 163
const HEIGHT = 42

const drawSprite = (name) => () =>
  `${defineSprites([name])}<g transform="translate(13 11)">${placeSprite(name, 1.25)}</g>`

const drawCalendar = ({ foreground }) =>
  `<path fill="none" stroke="${foreground}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" d="M14 14h18v17H14zM14 20h18M19 11v5M27 11v5M19 25h1M26 25h1"/>`

const drawCells = () =>
  [0, 1, 2, 3]
    .map(
      (index) =>
        `<rect class="l3" x="${14 + (index % 2) * 10}" y="${12 + (index >> 1) * 10}" width="8" height="8" rx="2"/>`,
    )
    .join("")

const drawOption = (label, option, drawIcon) => (theme, _activity, choice) => {
  const isPicked = option === choice
  return card({
    theme,
    width: WIDTH,
    height: HEIGHT,
    radius: 8,
    hasSky: false,
    title: `${label} theme`,
    css: `.label{font-size:15px}.picked{fill:${theme.levels[0]}}`,
    body: `${isPicked ? `<rect class="picked" x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" rx="7"/><rect class="l3" x="${WIDTH - 20}" y="17" width="8" height="8" rx="2"/>` : ""}${drawIcon(theme)}${text(42, 26, label, `class="strong label"`)}`,
  })
}

export const pickerDrawings = {
  "pick-date": drawOption("By date", "auto", drawCalendar),
  "pick-normal": drawOption("Normal", "none", drawCells),
  "pick-halloween": drawOption(
    "Halloween",
    "halloween",
    drawSprite("iconHalloween"),
  ),
  "pick-christmas": drawOption(
    "Christmas",
    "christmas",
    drawSprite("iconChristmas"),
  ),
  "pick-newyear": drawOption("New Year", "newyear", drawSprite("iconNewyear")),
}
