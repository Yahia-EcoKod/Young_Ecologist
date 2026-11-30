import * as THREE from 'three';
import { SKY_TOP, SKY_HORIZON, GRAY_MAX, GRAY_IN, GRAY_HOLD, GRAY_OUT } from './config.js';

const grayUniform = { value: 0 };

export function grayable(material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uGray = grayUniform;
    shader.fragmentShader = 'uniform float uGray;\n' + shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `#include <dithering_fragment>
       float grayLum = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
       gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(grayLum * 0.9), uGray);`);
  };
  return material;
}

export function createMood(scene, lights, sky) {
  const topNormal = new THREE.Color(SKY_TOP);
  const horizonNormal = new THREE.Color(SKY_HORIZON);
  const topSad = new THREE.Color(0x8e9aa1);
  const horizonSad = new THREE.Color(0xc4cbce);
  const top = new THREE.Color();
  const horizon = new THREE.Color();
  const base = { hemi: lights.hemi.intensity, sun: lights.sun.intensity };
  let level = 0, hold = 0;

  function apply() {
    grayUniform.value = level;
    top.copy(topNormal).lerp(topSad, level);
    horizon.copy(horizonNormal).lerp(horizonSad, level);
    sky.setColors(top, horizon, 1 - level);
    scene.fog.color.copy(horizon);
    lights.hemi.intensity = base.hemi * (1 - 0.25 * level);
    lights.sun.intensity = base.sun * (1 - 0.25 * level);
  }

  return {
    sadden() { hold = GRAY_HOLD; },
    reset() { hold = 0; level = 0; apply(); },
    update(dt) {
      if (hold > 0) {
        hold -= dt;
        level = Math.min(GRAY_MAX, level + dt * GRAY_MAX / GRAY_IN);
      } else if (level > 0) {
        level = Math.max(0, level - dt * GRAY_MAX / GRAY_OUT);
      } else return;
      apply();
    },
  };
}
