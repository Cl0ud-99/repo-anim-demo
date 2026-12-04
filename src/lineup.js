// Card library, card themes and the room choice. Everything can be swapped from the URL, no code changes:
//   ?theme=<id>            a whole themed lineup (src/cards/<theme>.js); default 'original' = the 15 recreated cards
//   ?cards=id,id,...       slots in order (missing slots keep the theme's card)
//   ?swap=4:id,7:id        replace single slots (0-based)
//   ?room=<id>             the scene around the paper strip (src/rooms.js, src/rooms/<id>.js)
import { hyperframes, anidoodle, remotion } from './art1.js';
import { unslop, threejs, excalidraw } from './art2.js';
import { lottie, blender, mgstyles } from './art3.js';
import { papercraft, comfyui, rembg } from './art4.js';
import { esrgan, opendesign, hallmark } from './art5.js';
import { NEW_CARDS, NEW_THEMES } from './cards/index.js';

const ORIG = { hyperframes, anidoodle, remotion, unslop, threejs, excalidraw, lottie, blender, mgstyles, papercraft, comfyui, rembg, esrgan, opendesign, hallmark };
export const LIB = { ...ORIG, ...NEW_CARDS };
// theme: { label, ids: [15 card ids, slot order], plan?: [{ title, sub, repo }] copy for the slots not drawn yet }
export const THEMES = { original: { label: '15 animation repos (original)', ids: Object.keys(ORIG) }, ...NEW_THEMES };

const q = new URLSearchParams(globalThis.location?.search || '');
export const THEME_ID = q.get('theme') || 'original';
export const ROOM_ID = q.get('room') || 'shoji';

export function lineupIds() {
  const th = THEMES[THEME_ID];
  if (!th) throw new Error(`unknown theme "${THEME_ID}" (known: ${Object.keys(THEMES).join(', ')})`);
  const ids = th.ids.slice();
  (q.get('cards') || '').split(',').forEach((id, i) => { if (id) ids[i] = id; });
  for (const s of (q.get('swap') || '').split(',').filter(Boolean)) { const [k, id] = s.split(':'); ids[Number(k)] = id; }
  if (ids.length !== 15) throw new Error(`lineup needs 15 cards, got ${ids.length}`);
  const bad = ids.filter((id) => !LIB[id]);
  if (bad.length) throw new Error(`unknown card id(s) ${bad.join(', ')} (known: ${Object.keys(LIB).join(', ')})`);
  return ids;
}
