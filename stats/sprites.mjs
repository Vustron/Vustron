// stats/sprites.mjs
// CHANGED: the pixel drawings of the seasons, copied from the portfolio
// (season-sprites.ts)

const COLORS = {
  o: "#fa7a18",
  O: "#c9560b",
  y: "#ffd34d",
  k: "#17131f",
  p: "#8b5cf6",
  P: "#6d3fd1",
  g: "#2f9e55",
  G: "#1d6b3a",
  r: "#d5303e",
  R: "#a81f2d",
  w: "#ffffff",
  s: "#bfe3ff",
  d: "#7fb0dc",
  c: "#5b93c9",
  b: "#7a4a21",
  n: "#141b3f",
}

const SPRITES = {
  batUp: `
p.........p
pp..p.p..pp
ppppppppppp
.pppypyppp.
..p.ppp.p..
.....p.....`,
  batDown: `
....p.p....
..ppppppp..
.pppypyppp.
pp.ppppp.pp
p...ppp...p
.....p.....`,
  ghost: `
..wwwww..
.wwwwwww.
.wkwwkww.
.wkwwkww.
.wwwwwww.
.wwkkwww.
.wwwwwww.
.wwwwwww.
.w.ww.ww.`,
  pumpkin: `
.....g.....
....gg.....
..ooOoOoo..
.ooyoooyoo.
oooyyoyyooo
ooooooooooo
ooyoyoyoyoo
.ooyyyyyoo.
..ooOoOoo..`,
  candy: `
p.......p
pp.ooo.pp
pppoyoppp
pp.ooo.pp
p.......p`,
  flake: `
...s...
.s.s.s.
..sws..
sswwwss
..sws..
.s.s.s.
...s...`,
  // The same flake for light backgrounds
  flakeDay: `
...d...
.d.d.d.
..dcd..
ddcccdd
..dcd..
.d.d.d.
...d...`,
  tree: `
....y....
....g....
...ggg...
...rgg...
..ggggg..
..ggygg..
.gggggggg
.grgggyg.
ggggggggg
....b....
....b....`,
  gift: `
..y...y..
...y.y...
rrrryrrrr
rrrryrrrr
.rrryrrr.
.yyyyyyy.
.rrryrrr.
.rrryrrr.`,
  cane: `
.rww.
r...r
w...w
....r
....w
....r
....w
....r`,
  star: `
....y....
....y....
...yyy...
yyyyyyyyy
.yyywyyy.
..yyyyy..
.yyy.yyy.
.y.....y.`,
  spark: `
...y...
.y.y.y.
..www..
yywwwyy
..www..
.y.y.y.
...y...`,
  // The V of the logo, dressed for each season
  iconHalloween: `
.......gG.......
......ggG.......
...oooOgOooo....
.ooooOooOooOooo.
.oooooooooooooo.
ookkoooooooookko
ookkkoooooookkko
oookkoooooookkoo
oookkkoooookkkoo
ooookkoooookkooo
ooookkkoookkkooo
oooookkoookkoooo
.oooookkokkoooo.
.ooooookkkooooo.
..oooookkkoooo..
...OooOooOooO...`,
  iconChristmas: `
GGGGrrrGGGGGGGGG
GGrrrrrrGGGGGGGG
GssRrrrrGGGGGGGG
GssRrrrrrGGGGGGG
GGssssssssGGwwwG
GGssssssssGGwwwG
GGGwwwGGGGGwwwGG
GGGwwwGGGGGwwwGG
GGGGwwwGGGwwwGGG
GGGGwwwGGGwwwGGG
GGGGGwwwGwwwGGGG
GGGGGwwwGwwwGGGG
GGGGGGwwwwwGGGGG
GGGGGGwwwwwGGGGG
GGGGGGGwwwGGGGGG
GGGGGGGGGGGGGGGG`,
  iconNewyear: `
nnnnnnnnnnynnynn
nnnnnnnnnnnynynn
nyyynnnnnynnnnny
nyyynnnnnnnyyynn
nnyyynnnnynyyyny
nnnyynnnnnnyynnn
nnnyyynnnnyyynyn
nnnnyynnnnyynnnn
nnnnyyynnyyynnnn
nnnnnyynnyynnnnn
nnnnnyyyyyynnnnn
nnnnnnyyyynnnnnn
nnnnnnyyyynnnnnn
nnnnnnnyynnnnnnn
nnnnnnnyynnnnnnn
nnnnnnnnnnnnnnnn`,
}

// Draws a sprite as one path for every color
const drawPixels = (name) => {
  const paths = SPRITES[name]
    .trim()
    .split("\n")
    .flatMap((line, row) =>
      [...line].map((letter, column) => ({ letter, column, row })),
    )
    .filter(({ letter }) => letter in COLORS)
    .reduce(
      (map, { letter, column, row }) =>
        map.set(letter, `${map.get(letter) ?? ""}M${column} ${row}h1v1h-1z`),
      new Map(),
    )
  return [...paths]
    .map(([letter, path]) => `<path fill="${COLORS[letter]}" d="${path}"/>`)
    .join("")
}

// Defines the sprites once, so a card can repeat them
export const defineSprites = (names) =>
  `<defs>${names.map((name) => `<g id="${name}" shape-rendering="crispEdges">${drawPixels(name)}</g>`).join("")}</defs>`

export const placeSprite = (name, pitch, attributes = "") =>
  `<use href="#${name}" transform="scale(${pitch})" ${attributes}/>`

// White drawings need an edge on the light cards
export const getOutline = ({ mode, foreground }, selector) =>
  mode === "light"
    ? `${selector}{filter:drop-shadow(0 0 1px ${foreground})}`
    : ""
