// Motion helpers for sticker parts and animated redraws (a = seconds since the card stood up).
export const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
// idle motion fades in once the part has sprung out of the card
export const on = (a, t0 = 0.25, d = 0.5) => ease((a - t0) / d);
// bouncing: 0 at each landing, 1 at the top of each hop
export const hop = (a, f) => Math.abs(Math.sin(a * f));
// squash-and-stretch for a hop of height b (0..1): squashed only right around the landing
export const squash = (b, k = 1, amt = 0.1) => { const l = (1 - b) ** 4; return { sy: 1 - amt * l * k, sx: 1 + amt * 0.7 * l * k }; };
// lub-dub heart beat, 0..1
export const beat = (a, f = 1.2) => { const p = (a * f) % 1; return Math.exp(-(((p - 0.08) / 0.05) ** 2)) + 0.6 * Math.exp(-(((p - 0.28) / 0.05) ** 2)); };
// decaying wobble after an event at time t0
export const jolt = (a, t0, f = 22, d = 6) => (a < t0 ? 0 : Math.exp(-(a - t0) * d) * Math.sin((a - t0) * f));
