// Текстуры дороги: земля и потёртая разметка. Рисуются кодом при запуске игры, отдельных картинок не нужно.
// Мягкие пятна земли, редкие камешки, тёмные края. Рисунок бесшовный вдоль дороги: куски стыкуются без шва.
import * as THREE from 'three';
import { ROAD_COLOR, TILE_LEN } from './config.js';

const WIDTH = 512;         // картинка 512 на 1024 пикселя (для телефона мало)
const HEIGHT = 1024;
const REPEAT_METERS = 12;  // сколько метров дороги закрывает одна картинка (TILE_LEN делится на это без остатка): чем больше, тем реже повтор рисунка
const EDGE_WIDTH = 0.09;   // какую долю ширины занимает тёмный край с каждой стороны

// Одинаковый «случайный» набор при каждом запуске: дорога не меняется от запуска к запуску
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRoadTexture() {
  const rand = seeded(7);
  const range = (a, b) => a + rand() * (b - a);
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const g = canvas.getContext('2d');

  g.fillStyle = '#' + new THREE.Color(ROAD_COLOR).getHexString();
  g.fillRect(0, 0, WIDTH, HEIGHT);

  // Всё, что рисуем у верхнего или нижнего края, дублируем с другой стороны: так картинка бесшовная
  const wrapped = (y, radius, draw) => {
    for (const shift of [-HEIGHT, 0, HEIGHT]) if (y + shift > -radius && y + shift < HEIGHT + radius) draw(y + shift);
  };

  // Мягкие пятна: тёмные (влажная земля) и светлые (сухая)
  for (let i = 0; i < 140; i++) {
    const x = range(0, WIDTH), y = range(0, HEIGHT), r = range(30, 90);
    const rgb = rand() < 0.55 ? '150,105,55' : '242,218,165';
    const alpha = range(0.12, 0.24);
    wrapped(y, r, (yy) => {
      const grad = g.createRadialGradient(x, yy, 0, x, yy, r);
      grad.addColorStop(0, `rgba(${rgb},${alpha})`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = grad;
      g.fillRect(x - r, yy - r, r * 2, r * 2);
    });
  }

  // Мелкая «крупа» земли
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = rand() < 0.5 ? 'rgba(140,98,52,0.18)' : 'rgba(250,230,185,0.2)';
    const size = range(1, 2.5);
    g.fillRect(range(0, WIDTH), range(0, HEIGHT), size, size);
  }

  // Редкие камешки: светлее земли, с тёмной тенью снизу
  for (let i = 0; i < 36; i++) {
    const x = range(WIDTH * 0.1, WIDTH * 0.9), y = range(0, HEIGHT), w = range(4, 8);
    wrapped(y, w, (yy) => {
      g.fillStyle = 'rgba(120,85,45,0.35)';
      g.beginPath(); g.ellipse(x + 1, yy + 1.5, w, w * 0.6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#c9b793';
      g.beginPath(); g.ellipse(x, yy, w, w * 0.6, 0, 0, Math.PI * 2); g.fill();
    });
  }

  // Тёмные края: земля у травы плотнее и влажнее
  const edge = WIDTH * EDGE_WIDTH;
  for (const [x0, x1] of [[0, edge], [WIDTH, WIDTH - edge]]) {
    const grad = g.createLinearGradient(x0, 0, x1, 0);
    grad.addColorStop(0, 'rgba(120,82,42,0.38)');
    grad.addColorStop(1, 'rgba(120,82,42,0)');
    g.fillStyle = grad;
    g.fillRect(Math.min(x0, x1), 0, edge, HEIGHT);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, Math.round(TILE_LEN / REPEAT_METERS));
  texture.anisotropy = 4;   // дорога вдали остаётся чёткой, а не размытой
  return texture;
}

// Потёртая разметка: старая сливочная краска, крупные пятна земли, выщербины по краям и концам, царапины вдоль.
// Выщербленные места прозрачные (в материале alphaTest), поэтому видна сама дорога. Пятна крупные: на бегу мелочь не видна.
const DASH_W = 32;
const DASH_H = 256;

export function createDashTexture(seed) {
  const rand = seeded(seed);
  const range = (a, b) => a + rand() * (b - a);
  const canvas = document.createElement('canvas');
  canvas.width = DASH_W;
  canvas.height = DASH_H;
  const g = canvas.getContext('2d');

  g.fillStyle = '#f0e4c8';
  g.fillRect(0, 0, DASH_W, DASH_H);

  // Крупные пятна земли поверх краски
  g.fillStyle = new THREE.Color(ROAD_COLOR).getStyle().replace('rgb(', 'rgba(').replace(')', ',0.5)');
  for (let i = 0; i < 12; i++) g.fillRect(range(-4, DASH_W - 6), range(0, DASH_H - 20), range(8, 22), range(14, 60));

  // Выщербины: краска стёрта до земли. Концы стёрты сильнее всего.
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 8; i++) g.fillRect(range(-4, DASH_W - 8), range(0, DASH_H - 20), range(6, 16), range(10, 45));
  for (const end of [0, DASH_H]) {
    for (let i = 0; i < 3; i++) g.fillRect(range(-4, DASH_W - 6), end + (end ? -range(8, 40) : range(-4, 30)) , range(8, 18), range(12, 40));
  }
  for (let i = 0; i < 10; i++) g.fillRect(rand() < 0.5 ? -2 : DASH_W - 5, range(0, DASH_H), range(4, 8), range(6, 22));   // зазубрины по длинным краям
  for (let i = 0; i < 90; i++) g.fillRect(range(0, DASH_W), range(0, DASH_H), range(1, 3), range(1, 4));                // мелкая крошка
  g.globalCompositeOperation = 'source-over';

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
