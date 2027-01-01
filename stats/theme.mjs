// stats/theme.mjs
// CHANGED: the colors and seasons of the portfolio (globals.css, seasons.ts)

export const TIME_ZONE = "Asia/Manila"

// Dates are month * 100 + day, and a season may cross into the next year
const SEASONS = [
  { id: "halloween", from: 1001, to: 1102 },
  { id: "christmas", from: 1201, to: 1227 },
  { id: "newyear", from: 1228, to: 107 },
]

// levels: the empty cell, then the four levels of the contribution chart
const THEMES = {
  none: {
    dark: {
      background: "hsl(240 10% 3.9%)",
      foreground: "hsl(0 0% 98%)",
      muted: "hsl(240 5% 64.9%)",
      border: "hsl(240 3.7% 15.9%)",
      levels: [
        "hsl(240 3.7% 15.9%)",
        "#196127",
        "#239a3b",
        "#7bc96f",
        "#c6e48b",
      ],
    },
    light: {
      background: "hsl(0 0% 100%)",
      foreground: "hsl(240 10% 3.9%)",
      muted: "hsl(240 3.8% 46.1%)",
      border: "hsl(240 5.9% 90%)",
      levels: ["hsl(240 6% 88%)", "#c6e48b", "#7bc96f", "#1f8537", "#196127"],
    },
  },
  halloween: {
    dark: {
      background: "hsl(264 32% 5.5%)",
      foreground: "hsl(0 0% 98%)",
      muted: "hsl(264 12% 69%)",
      border: "hsl(264 22% 19%)",
      levels: ["hsl(264 22% 17%)", "#631c03", "#bd561d", "#fa7a18", "#fddf68"],
    },
    light: {
      background: "hsl(34 75% 96.5%)",
      foreground: "hsl(240 10% 3.9%)",
      muted: "hsl(270 10% 38%)",
      border: "hsl(30 35% 84%)",
      levels: ["hsl(32 40% 86%)", "#ffd9a3", "#f7963e", "#b4480a", "#5b2a91"],
    },
  },
  christmas: {
    dark: {
      background: "hsl(158 36% 4.5%)",
      foreground: "hsl(0 0% 98%)",
      muted: "hsl(150 8% 67%)",
      border: "hsl(158 18% 17%)",
      levels: ["hsl(158 18% 15%)", "#1c5a34", "#cc3340", "#56c07a", "#ffd76a"],
    },
    light: {
      background: "hsl(140 32% 97%)",
      foreground: "hsl(240 10% 3.9%)",
      muted: "hsl(150 10% 36%)",
      border: "hsl(140 16% 84%)",
      levels: ["hsl(140 16% 85%)", "#add9b9", "#d5404d", "#187a3c", "#9b1c2c"],
    },
  },
  newyear: {
    dark: {
      background: "hsl(232 46% 6.5%)",
      foreground: "hsl(0 0% 98%)",
      muted: "hsl(230 16% 71%)",
      border: "hsl(232 28% 20%)",
      levels: ["hsl(232 28% 18%)", "#5c4313", "#b8862b", "#f0c24b", "#fff0b5"],
    },
    light: {
      background: "hsl(44 62% 96.5%)",
      foreground: "hsl(240 10% 3.9%)",
      muted: "hsl(232 14% 38%)",
      border: "hsl(42 30% 82%)",
      levels: ["hsl(43 32% 84%)", "#f1dc9a", "#dcae33", "#876000", "#2b2f77"],
    },
  },
}

const isNow =
  (day) =>
  ({ from, to }) =>
    from <= to ? day >= from && day <= to : day >= from || day <= to

// CHANGED: a theme also says which season and mode it belongs to
export const getThemes = (season) =>
  Object.fromEntries(
    Object.entries(THEMES[season]).map(([mode, theme]) => [
      mode,
      { ...theme, season, mode },
    ]),
  )

// CHANGED: the choice is a season, "none" for the normal theme or "auto" to
// follow the dates, like the theme menu of the portfolio
export const pickThemes = (now, choice) => {
  if (choice !== "auto") return getThemes(choice)
  const [month, date] = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    month: "numeric",
    day: "numeric",
  })
    .format(now)
    .split("/")
    .map(Number)
  return getThemes(SEASONS.find(isNow(month * 100 + date))?.id ?? "none")
}
