// stats/contact.mjs
// CHANGED: draws the contact cards in the colors of the season
import { card, round, text } from "./card.mjs"
import { defineSprites, getOutline, placeSprite } from "./sprites.mjs"

const WIDTH = 560
const HEIGHT = 192

// One drawing of the season for every card
const ORNAMENTS = {
  halloween: ["pumpkin", "candy", "ghost"],
  christmas: ["tree", "gift", "cane"],
  newyear: ["star", "spark", "star"],
}

const getColors = ({ background, foreground, levels, mode }) => {
  const mix = (base, color, share) =>
    `color-mix(in oklab,${base},${color} ${share}%)`
  return {
    top: mix(background, levels[2], 42),
    left: mix(background, levels[2], 28),
    right: mix(background, levels[2], 18),
    ring: mode === "dark" ? levels[4] : levels[3],
    paper: mix("#fff", levels[3], 6),
    envelope: mix("#fff", levels[3], 20),
    fold: mix("#fff", levels[3], 42),
    line: levels[3],
    ink: foreground,
    coin: background,
    cells: levels,
  }
}

const drawStand = (colors) => `
<path fill="${colors.left}" d="M28 136v8l72 36v-8z"/><path fill="${colors.right}" d="M172 136v8l-72 36v-8z"/><path fill="${colors.top}" d="M100 100l72 36-72 36-72-36z"/>
<ellipse class="ring" cx="100" cy="136" rx="54" ry="27" fill="none" stroke="${colors.ring}" stroke-width="4"/>`

// The envelope opens, shows its letter and closes again
const drawEnvelope = (colors) => ({
  css: `.letter{animation:letter 6s ease-in-out infinite}
.flap{transform-origin:100px 70px;animation:flap-open 6s ease-in-out infinite}
@keyframes letter{0%,22%,78%,100%{transform:translateY(38px)}36%,64%{transform:none}}
@keyframes flap-open{0%,10%,90%,100%{transform:scaleY(1)}22%,78%{transform:scaleY(-.8)}}`,
  body: `<path fill="${colors.fold}" d="M54 70h92v62H54z"/><g class="flap"><path fill="${colors.fold}" stroke="${colors.line}" stroke-width="3" stroke-linejoin="round" d="M54 70h92l-46 36z"/></g>
<clipPath id="pocket"><path d="M50 0h100v132H50z"/></clipPath><g clip-path="url(#pocket)"><g class="letter"><rect x="64" y="30" width="72" height="62" rx="2" fill="${colors.paper}"/><path stroke="${colors.cells[2]}" stroke-width="4" stroke-linecap="round" d="M74 44h34M74 55h52M74 66h46"/><circle cx="123" cy="43" r="5" fill="${colors.line}"/></g></g>
<path fill="${colors.envelope}" stroke="${colors.line}" stroke-width="3" stroke-linejoin="round" d="M54 70l46 36 46-36v62H54z"/><path fill="none" stroke="${colors.line}" stroke-width="3" d="M54 132l36-34M146 132l-36-34"/>`,
})

const OCTOCAT =
  "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"

// The coin turns from the octocat to a piece of the contribution chart
const COIN_LEVELS = [1, 3, 4, 2, 4, 1, 3, 2, 3]
const drawCoin = (colors) => ({
  css: `.front,.back{transform-origin:100px 88px;animation:front 6s ease-in-out infinite}
.back{animation-name:back}
@keyframes front{0%,36%,94%,100%{transform:scaleX(1)}42%,88%{transform:scaleX(0)}}
@keyframes back{0%,42%,88%,100%{transform:scaleX(0)}48%,82%{transform:scaleX(1)}}
@media (prefers-reduced-motion:reduce){.back{display:none}}`,
  body: `<g class="front"><path fill="${colors.ink}" transform="translate(56 43.500) scale(3.667)" d="${OCTOCAT}"/></g><g class="back"><circle cx="100" cy="88" r="42" fill="${colors.coin}" stroke="${colors.ink}" stroke-width="4"/>${COIN_LEVELS.map((level, index) => `<rect x="${72 + (index % 3) * 20}" y="${60 + Math.floor(index / 3) * 20}" width="16" height="16" rx="3" fill="${colors.cells[level]}"/>`).join("")}</g>`,
})

// The dot of the i jumps off the logo and lands with a ripple
const drawLinkedIn = (colors) => ({
  css: `.dot{animation:jump 6s infinite}
.ripple{transform-origin:78.500px 66px;opacity:0;animation:ripple 6s ease-out infinite}
@keyframes jump{0%,20%,58%,100%{transform:none;animation-timing-function:cubic-bezier(.2,.7,.5,1)}39%{transform:translateY(-46px);animation-timing-function:cubic-bezier(.5,0,.8,.3)}}
@keyframes ripple{0%,57%{opacity:0;transform:scale(.3)}58%{opacity:.9;transform:scale(.3)}72%,100%{opacity:0;transform:scale(1.5)}}`,
  body: `<rect x="58" y="48" width="84" height="84" rx="8" fill="#0a66c2"/><path fill="#fff" d="M71 79h15v40H71zM94 79h14v6c3-5 8-7 13-7 11 0 14 7 14 17v24h-15V98c0-5-1-8-5-8-5 0-6 4-6 8v21H94z"/><circle class="ripple" cx="78.500" cy="66" r="20" fill="none" stroke="${colors.ring}" stroke-width="3"/><circle class="dot" cx="78.500" cy="66" r="8" fill="#fff" stroke="#0a66c2" stroke-width="2"/>`,
})

const drawContact = (title, detail, drawObject, index) => (theme) => {
  const colors = getColors(theme)
  const object = drawObject(colors)
  const ornament = ORNAMENTS[theme.season]?.[index]
  const decoration = ornament
    ? `${defineSprites([ornament])}<g transform="translate(488 22)"><g class="ornament">${placeSprite(ornament, 4)}</g></g>`
    : ""
  return card({
    theme,
    width: WIDTH,
    height: HEIGHT,
    radius: 20,
    title: `${title}: ${detail}`,
    css: `.title{font-size:40px}.detail{font-size:${detail.length > 20 ? 23 : 25}px}
.ring{transform-origin:100px 136px;animation:ring 3s ease-in-out infinite alternate}
${getOutline(theme, ".ornament")}
.ornament{animation:bob 2.400s ease-in-out ${round(index * -0.7)}s infinite alternate}
@keyframes ring{from{transform:scale(.86);opacity:.5}to{transform:none;opacity:1}}
@keyframes bob{from{transform:translateY(-4px)}to{transform:translateY(5px)}}
${object.css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`,
    body: `${decoration}${drawStand(colors)}${object.body}${text(200, 90, title, `class="strong title"`)}${text(200, 132, detail, `class="detail"`)}`,
  })
}

export const drawEmailCard = drawContact(
  "Email",
  "vustronvustronus@gmail.com",
  drawEnvelope,
  0,
)
export const drawLinkedInCard = drawContact(
  "LinkedIn",
  "in/vustron",
  drawLinkedIn,
  1,
)
export const drawGitHubCard = drawContact("GitHub", "@Vustron", drawCoin, 2)
