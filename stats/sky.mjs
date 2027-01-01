// stats/sky.mjs
// CHANGED: what moves behind a card in each season, after the portfolio
// (season-sky.ts). Snow at Christmas, bats and embers at Halloween, fireworks
// at New Year
import { random as pickRandom, round } from "./card.mjs"
import { defineSprites, placeSprite } from "./sprites.mjs"

const AREA_PER_FLAKE = 9000
const AREA_PER_EMBER = 11_000
const AREA_PER_BAT = 70_000
const AREA_PER_ROCKET = 60_000
const ROCKET_GAP = 1.6
const SPARKS = 30

// Every card has its own numbers, so neighbors don't move alike
const getRandom = (seed) => {
  const random = (index) => pickRandom(index + seed)
  const between = (index, min, max) => min + random(index) * (max - min)
  return { random, between }
}
const repeat = (count, draw) =>
  Array.from({ length: Math.round(count) }, (_, index) => draw(index)).join("")

// Snow falls for its whole way in a loop, and starts somewhere along it
const drawSnow = (theme, width, height, seed) => {
  const { random, between } = getRandom(seed)
  const isDark = theme.mode === "dark"
  const sprite = isDark ? "flake" : "flakeDay"
  const color = isDark ? "hsl(210 60% 92%)" : "hsl(210 45% 72%)"
  const flakes = repeat((width * height) / AREA_PER_FLAKE, (index) => {
    const depth = between(index + 1, 0.35, 1)
    const time = (height + 60) / (depth * 42)
    const size = round(2 + depth * 4)
    const shape =
      index % 5 === 0
        ? placeSprite(sprite, depth > 0.7 ? 3 : 2)
        : `<rect width="${size}" height="${size}" fill="${color}"/>`
    return `<g class="fall" opacity="${round(0.25 + depth * 0.45)}" style="--x:${round(random(index + 200) * width)}px;--t:${round(time)}s;--d:${round(-random(index + 300) * time)}s"><g class="sway" style="--d:${round(-random(index + 400) * 4)}s">${shape}</g></g>`
  })
  return {
    css: `.fall{translate:var(--x) -30px;animation:fall var(--t) linear var(--d) infinite}
.sway{animation:sway 4s ease-in-out var(--d) infinite alternate}
@keyframes fall{to{translate:var(--x) ${height + 30}px}}
@keyframes sway{from{transform:translateX(-12px)}to{transform:translateX(12px)}}`,
    body: defineSprites([sprite]) + flakes,
  }
}

const drawNight = (_theme, width, height, seed) => {
  const { random, between } = getRandom(seed)
  const embers = repeat((width * height) / AREA_PER_EMBER, (index) => {
    const size = round(between(index + 1, 2, 5))
    const time = (height + 20) / (size * 7)
    return `<rect class="ember l3" width="${size}" height="${size}" style="--x:${round(random(index + 200) * width)}px;--t:${round(time)}s;--d:${round(-random(index + 300) * time)}s"/>`
  })
  const bats = repeat(Math.max(1, (width * height) / AREA_PER_BAT), (index) => {
    const time = (width + 120) / between(index + 20, 45, 95)
    const pitch = index % 3 === 0 ? 4 : 3
    const path = index % 2 === 0 ? "right" : "left"
    return `<g class="bat" style="--y:${round(height * between(index + 60, 0.06, 0.75))}px;--t:${round(time)}s;--d:${round(-random(index + 80) * time)}s;animation-name:${path}"><g class="sway" style="--d:${round(-random(index + 90) * 4)}s">${placeSprite("batUp", pitch, `class="up"`)}${placeSprite("batDown", pitch, `class="down"`)}</g></g>`
  })
  return {
    css: `.ember{translate:var(--x) ${height + 10}px;animation:rise var(--t) linear var(--d) infinite,glow 3.1s ease-in-out var(--d) infinite alternate}
.bat{opacity:.6;animation:right var(--t) linear var(--d) infinite}
.sway{animation:sway 2s ease-in-out var(--d) infinite alternate}
.up,.down{animation:flap .57s steps(1) infinite}
.down{animation-delay:-.285s}
@keyframes rise{to{translate:var(--x) -10px}}
@keyframes glow{from{opacity:.18}to{opacity:.5}}
@keyframes right{from{translate:-60px var(--y)}to{translate:${width + 60}px var(--y)}}
@keyframes left{from{translate:${width + 60}px var(--y)}to{translate:-60px var(--y)}}
@keyframes sway{from{transform:translateY(-14px)}to{transform:translateY(14px)}}
@keyframes flap{0%{opacity:1}50%,100%{opacity:0}}`,
    body: defineSprites(["batUp", "batDown"]) + embers + bats,
  }
}

const drawFireworks = (_theme, width, height, seed) => {
  const { between } = getRandom(seed)
  const count = Math.max(3, Math.round((width * height) / AREA_PER_ROCKET))
  const loop = round(count * ROCKET_GAP)
  const reach = Math.min(110, height * 0.36)
  const share = (seconds) => round((seconds / loop) * 100)
  const rockets = repeat(count, (index) => {
    // Every rocket gets its own part of the width, in a mixed order
    const slot =
      (index * 2 + (index * 2 >= count ? 1 - (count % 2) : 0)) % count
    const x = ((slot + between(index + 10, 0.25, 0.75)) / count) * width
    const y = height * between(index + 20, 0.15, 0.5)
    const level = 2 + (index % 3)
    const sparks = repeat(SPARKS, (spark) => {
      const angle = (spark / SPARKS) * Math.PI * 2
      const distance = reach * (spark % 2 === 0 ? 1 : 0.58)
      return `<rect class="spark l${level}" x="-3" y="-3" width="6" height="6" style="--u:${round(Math.cos(angle) * distance)}px;--v:${round(Math.sin(angle) * distance)}px"/>`
    })
    return `<g transform="translate(${round(x)} ${round(y)})" style="--d:${round(index * ROCKET_GAP)}s"><rect class="rocket l4" x="-2" width="4" height="12" style="--h:${round(height - y + 12)}px"/>${sparks}</g>`
  })
  return {
    css: `.rocket,.spark{opacity:0;animation:rocket ${loop}s linear var(--d) infinite}
.spark{animation-name:spark}
@keyframes rocket{0%{opacity:.7;translate:0 var(--h)}${share(0.9)}%{opacity:.7;translate:0 0}${share(0.92)}%,100%{opacity:0;translate:0 0}}
@keyframes spark{0%,${share(0.9)}%{opacity:0;translate:0 0;scale:1;animation-timing-function:cubic-bezier(.1,.7,.4,1)}${share(0.92)}%{opacity:.65;translate:0 0;scale:1;animation-timing-function:cubic-bezier(.1,.7,.4,1)}${share(2.6)}%,100%{opacity:0;translate:var(--u) calc(var(--v) + 22px);scale:.33}}`,
    body: rockets,
  }
}

const SKIES = {
  none: () => ({ css: "", body: "" }),
  halloween: drawNight,
  christmas: drawSnow,
  newyear: drawFireworks,
}

// Visitors who turned motion off see no sky, like on the portfolio
export const drawSky = (theme, width, height, seed) => {
  const { css, body } = SKIES[theme.season](theme, width, height, seed)
  return {
    css: `${css}
@media (prefers-reduced-motion:reduce){.sky{display:none}}`,
    body,
  }
}
