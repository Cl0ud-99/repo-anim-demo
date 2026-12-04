import * as THREE from 'three';
import { rng } from './draw.js';
import { WAVE } from './timeline.js';

// Star glints in the low "parade" shot: each one is born just after the card under it springs back up
// from the fold-down wave, so the glints trail the wave crest from the far end of the row toward the camera.
export function makeSparkles(scene) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 34);
  g.addColorStop(0, 'rgba(255,252,235,1)'); g.addColorStop(0.3, 'rgba(255,234,175,0.75)'); g.addColorStop(1, 'rgba(255,205,120,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  x.fillStyle = 'rgba(255,250,228,0.95)';   // four tapered rays
  for (const [dx, dy] of [[1, 0], [0, 1]]) {
    x.beginPath(); x.moveTo(64 - 62 * dx, 64 - 62 * dy); x.lineTo(64 + 6 * dy, 64 + 6 * dx); x.lineTo(64 + 62 * dx, 64 + 62 * dy); x.lineTo(64 - 6 * dy, 64 - 6 * dx); x.fill();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const r = rng(17), list = [];
  for (let i = 0; i < 64; i++) {
    // depthWrite + alphaTest: the depth of field blurs a glint by its own distance, not by the wall behind it
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: true, alphaTest: 0.06 }));
    const px = 8.2 + r() * 6.2, far = Math.max(1, 1 + 0.15 * (12.5 - px));
    const base = new THREE.Vector3(px + (r() - 0.5) * 0.3, 0.3 + r() * 0.32, -0.12 + r() * 0.3);
    const t0 = WAVE.t12 + WAVE.step * (px - 12) + 0.05 + r() * 0.3;
    list.push({ m, base, t0, life: 0.35 + r() * 0.45, s: (0.03 + r() * 0.04) * far, dx: (r() - 0.5) * 0.12, ph: r() * 6 });
    m.visible = false; scene.add(m);
  }
  return {
    update(t) {
      for (const p of list) {
        const u = (t - p.t0) / p.life; p.m.visible = u > 0 && u < 1; if (!p.m.visible) continue;
        p.m.position.set(p.base.x + p.dx * u, p.base.y + u * 0.16, p.base.z);
        const a = Math.sin(Math.PI * u) * (0.6 + 0.4 * Math.sin(t * 25 + p.ph));
        p.m.material.opacity = a; p.m.scale.setScalar(p.s * (0.6 + 0.6 * a));
      }
    },
  };
}
