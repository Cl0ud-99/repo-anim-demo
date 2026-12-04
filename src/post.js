import * as THREE from 'three';

// Scene -> MSAA render target with depth -> single-pass gather depth of field -> sRGB screen.
export function makeDOF(renderer, W, H) {
  const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
  rt.depthTexture = new THREE.DepthTexture(W, H); rt.depthTexture.type = THREE.FloatType;
  const mat = new THREE.ShaderMaterial({
    uniforms: { tColor: { value: rt.texture }, tDepth: { value: rt.depthTexture }, res: { value: new THREE.Vector2(W, H) },
      near: { value: 0.05 }, far: { value: 60 }, focus: { value: 1.5 }, K: { value: 0.05 }, maxR: { value: 0.015 * H }, exposure: { value: 1.0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */`
      precision highp float; varying vec2 vUv;
      uniform sampler2D tColor, tDepth; uniform vec2 res; uniform float near, far, focus, K, maxR, exposure;
      float lin(float d) { return near * far / (far - d * (far - near)); }
      float coc(float z) { return clamp(K * abs(1.0 / focus - 1.0 / z) * res.y - 1.0, 0.0, maxR); }   // 1 px acceptable blur
      vec3 toSRGB(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
      void main() {
        vec2 px = 1.0 / res;
        float cd = lin(texture2D(tDepth, vUv).x), cs = coc(cd);
        vec3 col = texture2D(tColor, vUv).rgb; float tot = 1.0; float radius = 0.6;
        for (int i = 0; i < 600; i++) {
          if (radius >= maxR) break;
          float ang = float(i) * 2.39996323;
          vec2 tc = vUv + vec2(cos(ang), sin(ang)) * px * radius;
          vec3 sc = texture2D(tColor, tc).rgb; float sd = lin(texture2D(tDepth, tc).x); float ss = coc(sd);
          if (sd > cd) ss = clamp(ss, 0.0, cs * 2.0);
          float m = smoothstep(radius - 0.5, radius + 0.5, ss);
          col += mix(col / tot, sc, m); tot += 1.0; radius += 0.7 / radius;
        }
        col /= tot;
        col *= exposure;
        vec2 d = vUv - 0.5; col *= 1.0 - 0.18 * dot(d, d) * 2.0;
        gl_FragColor = vec4(toSRGB(col), 1.0);
      }`,
    depthTest: false, depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false;
  const pscene = new THREE.Scene(); pscene.add(quad);
  const pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return {
    uniforms: mat.uniforms,
    render(scene, camera, focus) {
      mat.uniforms.focus.value = focus; mat.uniforms.near.value = camera.near; mat.uniforms.far.value = camera.far;
      renderer.setRenderTarget(rt); renderer.render(scene, camera);
      renderer.setRenderTarget(null); renderer.render(pscene, pcam);
    },
  };
}
