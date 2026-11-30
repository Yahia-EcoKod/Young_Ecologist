// Эффекты экрана победы (около 3 секунд, потом всё затихает):
// мягкое свечение за героем, блик на медали и несколько мелких искорок вокруг героя.
import * as THREE from 'three';
import { WIN_GLOW_PEAK, WIN_GLOW_REST, WIN_SHINE_AT, WIN_GLITTER_FROM, WIN_GLITTER_TO, WIN_GLITTER_RATE } from './config.js';

const rand = (a, b) => a + Math.random() * (b - a);

// Круглое пятно света: в центре светло-салатовое, к краям прозрачное
function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(230,250,170,1)');
  grad.addColorStop(0.4, 'rgba(170,225,110,0.55)');
  grad.addColorStop(1, 'rgba(140,210,100,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Яркость свечения по времени: появляется (0.4-1.2 с), потом медленно успокаивается до WIN_GLOW_REST (к 3.7 с)
function glowAt(t) {
  if (t < 0.4) return 0;
  if (t < 1.2) return WIN_GLOW_PEAK * (t - 0.4) / 0.8;
  if (t < 3.7) return WIN_GLOW_PEAK + (WIN_GLOW_REST - WIN_GLOW_PEAK) * (t - 1.2) / 2.5;
  return WIN_GLOW_REST;
}

export function createWinFx(scene, particles, medal) {
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false, fog: false, opacity: 0 }),
  );
  glow.position.set(0, 1.0, -1.2);   // позади героя, лицом к камере
  glow.scale.setScalar(3.8);
  glow.visible = false;
  scene.add(glow);

  const at = new THREE.Vector3();
  let t = 0, acc = 0, shone = false, active = false;

  return {
    start() { t = 0; acc = 0; shone = false; active = true; glow.material.opacity = 0; glow.visible = true; },
    update(dt) {
      if (!active) return;
      t += dt;
      glow.material.opacity = glowAt(t);
      if (!shone && t >= WIN_SHINE_AT) {
        shone = true;
        medal.pulse();
        medal.worldPosition(at);
        particles.sparks(at.x, at.y, at.z, 0.4);
      }
      if (t >= WIN_GLITTER_FROM && t < WIN_GLITTER_TO) {
        acc += dt * WIN_GLITTER_RATE;
        while (acc >= 1) { acc--; particles.glitter(rand(-0.9, 0.9), rand(0.2, 2.0), rand(-0.4, 0.6)); }
      }
    },
    stop() { active = false; glow.visible = false; },
  };
}
