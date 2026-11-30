// Неровная земляная кромка между дорогой и травой: полоса с «рваным» внешним краем.
// Ширина меняется вдоль дороги по нескольким волнам плюс мелкая дрожь. Волн на кусок целое число, поэтому куски стыкуются без шва.
import * as THREE from 'three';
import { ROAD_HALF, TILE_LEN } from './config.js';

const STEP = 0.25;          // шаг вдоль дороги, метров (мельче - плавнее край)
const BASE_WIDTH = 0.6;     // средняя ширина полосы, метров
const WAVES = [[4, 0.3], [9, 0.18], [17, 0.1]];   // [сколько волн на кусок, размах в метрах]
const JITTER = 0.1;         // мелкая дрожь края, метров (0 - гладкие волны)
const INNER_REACH = 0.3;    // насколько земляные «языки» заходят на дорогу, метров (0 - внутренний край прямой)
const LIFT = 0.02;          // высота полосы над землёй: чуть выше дороги, чтобы не мерцала

const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

// Две полосы (слева и справа) одним предметом. Разные seed дают разные края.
function buildEdgeGeometry(seed) {
  const rand = seeded(seed);
  const count = Math.round(TILE_LEN / STEP);
  const positions = [];
  const indices = [];
  for (const side of [-1, 1]) {
    const phases = WAVES.map(() => rand() * Math.PI * 2);
    const jitter = Array.from({ length: count }, () => (rand() - 0.5) * 2 * JITTER);
    const reach = Array.from({ length: count }, () => rand() * INNER_REACH);
    const start = positions.length / 3;
    for (let i = 0; i <= count; i++) {
      const z = -i * STEP;
      const waves = WAVES.reduce((sum, [k, amp], n) => sum + amp * Math.sin(2 * Math.PI * k * i / count + phases[n]), 0);
      const width = Math.max(0.08, BASE_WIDTH + waves + jitter[i % count]);   // последняя точка повторяет первую: шов незаметен
      const outer = ROAD_HALF + width;
      const inner = ROAD_HALF - reach[i % count];
      positions.push(side * inner, LIFT, z, side * outer, LIFT, z);
    }
    for (let i = 0; i < count; i++) {
      const a = start + i * 2, b = a + 1, c = a + 2, d = a + 3;
      if (side > 0) indices.push(a, b, c, b, d, c);
      else indices.push(a, c, b, b, c, d);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// Два разных края: куски дороги чередуют их, и рисунок не повторяется подряд
export const createEdgeVariants = () => [buildEdgeGeometry(11), buildEdgeGeometry(29)];
