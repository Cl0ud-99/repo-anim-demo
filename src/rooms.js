import * as THREE from 'three';
import { rng } from './draw.js';
import { buildRoom, buildGobo } from './env.js';
import { makeMug, makeCrayonBox, makeCrayon, makePencil, PENCIL_COLORS } from './props.js';
import { NEW_ROOMS } from './rooms/index.js';

// A room is everything around the paper strip: backdrop colour, lights, the board under the pages,
// desk props and the window shadows. Pick one with ?room=<id>; the default 'shoji' is the recreation.
// Fields: label, bg, hemi [sky, ground, intensity], sun [colour, intensity], fill [colour, intensity],
// exposure?, lightDir? [x, y, z] (sun direction, default (-0.42, 1, 0.62)),
// build(scene), board(len, depth) -> Mesh, props(scene), gobo(scene, lightDir), tick?(t)
export const shoji = {
  label: 'Shoji room (original)', bg: '#d8b27a',
  hemi: ['#fff4e4', '#6a4a35', 1.5], sun: ['#fff0dc', 1.45], fill: ['#fff0dc', 0.55], exposure: 1,
  build: (scene) => buildRoom(scene),
  board: (len, depth) => new THREE.Mesh(new THREE.BoxGeometry(len + 0.06, 0.02, depth + 0.07), new THREE.MeshStandardMaterial({ color: '#2346a8', roughness: 0.6 })),
  props(scene) {   // desk props behind the pages, a few loose crayons in front
    const r = rng(42);
    for (let k = -1; k < 9; k++) {
      if (k === 7) { r(); r(); r(); continue; }
      const mug = makeMug(k + 3); mug.position.set(k * 2 + 0.35, 0, -1.25 + r() * 0.15); mug.rotation.y = r() * 6; scene.add(mug);
      const box = makeCrayonBox(k + 5); box.position.set(k * 2 + 1.25, 0, -1.05 + r() * 0.15); box.rotation.y = (r() - 0.5) * 0.7; scene.add(box);
    }
    const mugF = makeMug(9); mugF.position.set(14.45, 0, -1.25); scene.add(mugF);
    const boxF = makeCrayonBox(8); boxF.position.set(14.98, 0, -1.12); boxF.rotation.y = -0.12; scene.add(boxF);
    for (let k = 0; k < 22; k++) {
      const c = r() < 0.5 ? makeCrayon(PENCIL_COLORS[k % 8], 0.2, 0.016) : makePencil(PENCIL_COLORS[(k + 3) % 8], 0.38, 0.011);
      c.rotation.set(0, r() * 6, Math.PI / 2); c.position.set(-0.6 + k * 0.75 + r() * 0.3, 0.016, 0.95 + r() * 0.4); scene.add(c);
    }
  },
  gobo: (scene, dir) => buildGobo(scene, dir, Array.from({ length: 7 }, (_, k) => [k * 2.5 - 0.3, 0.1])),
};

export const ROOMS = { shoji, ...NEW_ROOMS };
