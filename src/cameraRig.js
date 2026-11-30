// Камера. Три режима: «меню» (герой крупно спереди), «игра» (вид сзади сверху) и «конец» (герой в верхней части экрана, внизу карточка).
import * as THREE from 'three';
import { SHAKE_TIME, SHAKE_POWER } from './config.js';

let mode = 'menu';
const base = new THREE.Vector3();   // где камера стоит без тряски
let shake = 0;                      // сколько секунд ещё трясёмся
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;   // если в телефоне включено «уменьшить движение», тряски нет

export function setCameraMode(camera, newMode) {
  mode = newMode; shake = 0;
  applyCamera(camera);
}

// Удар: камера коротко дрожит, дрожь затихает к концу
export function shakeCamera() { if (!calm) shake = SHAKE_TIME; }
export function updateShake(camera, dt) {
  if (shake <= 0) return;
  shake = Math.max(0, shake - dt);
  const k = (shake / SHAKE_TIME) ** 2 * SHAKE_POWER;
  camera.position.set(base.x + (Math.random() - 0.5) * 2 * k, base.y + (Math.random() - 0.5) * 2 * k, base.z);
}

export function applyCamera(camera) {
  camera.near = 0.1; camera.far = 120;
  if (mode === 'menu') {
    camera.fov = 40;
    camera.position.set(0, 1.6, 6.2);
    camera.lookAt(0, 0.55, 0);
  } else if (mode === 'end') {
    camera.fov = 40;
    camera.position.set(0, 1.4, 7.6);
    camera.lookAt(0, 0, 0);               // смотрим ниже героя, поэтому на экране он поднимается вверх
  } else {
    camera.fov = 70;
    // Расстояние почти одинаковое на всех экранах, чтобы скорость выглядела одинаково
    const tanHalfH = Math.tan(THREE.MathUtils.degToRad(35)) * camera.aspect;
    const dist = THREE.MathUtils.clamp(3.4 / tanHalfH, 10, 11);
    camera.position.set(0, 2.6 + dist * 0.35, dist);
    camera.lookAt(0, 1.0, -6);
  }
  base.copy(camera.position);
  camera.updateProjectionMatrix();
}
