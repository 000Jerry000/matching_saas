// Generates neutral, abstract placeholder images for demo shops (public/demo/*.svg).
// Run: node scripts/gen-placeholders.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const palettes = [
  ["#f43f5e", "#fb7185", "#fecdd3"], ["#be185d", "#ec4899", "#fbcfe8"], ["#7c3aed", "#a78bfa", "#ede9fe"],
  ["#0e7490", "#22d3ee", "#cffafe"], ["#b45309", "#f59e0b", "#fef3c7"], ["#1e3a8a", "#3b82f6", "#dbeafe"],
  ["#9f1239", "#e11d48", "#ffe4e6"], ["#4c1d95", "#8b5cf6", "#f5f3ff"], ["#065f46", "#10b981", "#d1fae5"],
  ["#831843", "#db2777", "#fce7f3"], ["#78350f", "#d97706", "#fffbeb"], ["#312e81", "#6366f1", "#e0e7ff"],
];

let seed = 42;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);

mkdirSync("public/demo", { recursive: true });
palettes.forEach(([dark, mid, light], i) => {
  const circles = Array.from({ length: 6 }, () => {
    const r = 60 + rnd() * 200;
    return `<circle cx="${(rnd() * 800).toFixed(0)}" cy="${(rnd() * 600).toFixed(0)}" r="${r.toFixed(0)}" fill="${light}" opacity="${(0.12 + rnd() * 0.2).toFixed(2)}"/>`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${dark}"/><stop offset="1" stop-color="${mid}"/></linearGradient></defs>
<rect width="800" height="600" fill="url(#g)"/>${circles}
<text x="400" y="315" text-anchor="middle" font-family="sans-serif" font-size="28" letter-spacing="8" fill="#ffffff" opacity="0.55">DEMO IMAGE</text>
</svg>\n`;
  writeFileSync(`public/demo/shop-${String(i + 1).padStart(2, "0")}.svg`, svg);
});
console.log(`wrote ${palettes.length} placeholders to public/demo/`);
