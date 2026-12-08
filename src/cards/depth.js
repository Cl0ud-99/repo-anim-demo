// Per-card layer depth for the UI lineup. Each card gets its own [near, far] stand-off for its sticker parts, chosen
// from what the card shows: icon cards sit close to the paper, stacked-page cards fan out deep. Inside a card the
// parts keep their authored order and relative spacing (their z), only re-spread over the card's own range.
// The result is the final distance off the card (pd.zd, no global multiplier). ?tiers=0 restores z * DEPTH.
import { tailwind, shadcn, lucide, radix, bootstrap } from './ui.js';
import { mui, chakra, antd, daisyui } from './ui2.js';
import { headlessui, mantine, heroicons } from './ui3.js';
import { openprops, pandacss, unocss } from './ui4.js';
import { penpot, tldraw, storybook, roughjs, p5js } from './design.js';
import { d3, paperjs, konva } from './design2.js';
import { pixijs, mermaid, grapesjs } from './design3.js';
import { fabricjs, onlook, chromajs, svgo } from './design4.js';
import { gsap, motion, animejs, reactspring, lenis } from './motion.js';
import { autoanimate, rive, theatrejs } from './motion2.js';
import { popmotion, swiper, vantajs } from './motion3.js';
import { tsparticles, typedjs, barbajs, mojs } from './motion4.js';

const SHALLOW = { name: 'shallow', range: [0.01, 0.03], front: 0.055 };
const MID = { name: 'mid', range: [0.012, 0.05] };              // front strip keeps its own dz
const DEEP = { name: 'deep', range: [0.012, 0.08], front: 0.08 };
const TIERS = [
  [SHALLOW, [lucide, heroicons, openprops, unocss]],
  [MID, [tailwind, shadcn, headlessui, daisyui, pandacss, antd]],
  [DEEP, [bootstrap, radix, chakra, mui, mantine]],
  // design theme: flat drawings sit close, pointer-driven editors (a hand over a selected object) fan out deep
  [SHALLOW, [roughjs, chromajs, paperjs]],
  [MID, [penpot, tldraw, storybook, p5js, d3, pixijs, mermaid, svgo]],
  [DEEP, [konva, fabricjs, grapesjs, onlook]],
  // motion theme: flat diagrams sit close, pointer- and stage-driven cards fan out deep
  [SHALLOW, [gsap, animejs, typedjs]],
  [MID, [motion, reactspring, lenis, autoanimate, popmotion, vantajs, tsparticles, mojs]],
  [DEEP, [rive, theatrejs, swiper, barbajs]],
];

export const DEPTH_TIERS = new URLSearchParams(globalThis.location?.search || '').get('tiers') !== '0';

if (DEPTH_TIERS) for (const [tier, cards] of TIERS) for (const c of cards) {
  c.depthTier = tier.name;
  if (tier.front && c.front) c.front.dz = tier.front;
  const parts = Object.values(c.parts || {}); if (!parts.length) continue;
  const zs = parts.map((p) => p.z ?? 0.018), lo = Math.min(...zs), hi = Math.max(...zs), [n, f] = tier.range;
  for (const p of parts) p.zd = hi - lo > 1e-6 ? n + (f - n) * ((p.z ?? 0.018) - lo) / (hi - lo) : (n + f) / 2;
  for (const p of parts) if (p.zMax) p.zd = Math.min(p.zd, p.zMax);   // a part that must not drift over its neighbours in the side shots
}
