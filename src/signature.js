import { SIGNATURE_SIZE, SIGNATURE_STROKES } from './signatureData.js';

const WRITE_SECONDS = 3.2;
const PEN_WIDTH = 17;
const IMAGE_URL = 'assets/logo/signature.png';
const MIN_WEIGHT = 20;

export function createSignature() {
  const [width, height] = SIGNATURE_SIZE;
  const canvas = document.createElement('canvas');
  canvas.className = 'signature';
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const image = new Image();
  image.src = IMAGE_URL;
  let frameId = 0;

  const strokes = SIGNATURE_STROKES.map(({ points, speed, ease }) => {
    const lengths = [0];
    for (let i = 2; i < points.length; i += 2) {
      lengths.push(lengths[lengths.length - 1] + Math.hypot(points[i] - points[i - 2], points[i + 1] - points[i - 1]));
    }
    const length = lengths[lengths.length - 1];
    return { points, lengths, length, easeOut: ease === 'out', weight: Math.max(length / speed, MIN_WEIGHT) };
  });
  const totalWeight = strokes.reduce((sum, s) => sum + s.weight, 0);

  function tracePath(stroke, fraction) {
    const { points, lengths, length } = stroke;
    const target = fraction * length;
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 1; i < lengths.length; i++) {
      if (lengths[i] <= target) {
        ctx.lineTo(points[i * 2], points[i * 2 + 1]);
      } else {
        const part = (target - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
        ctx.lineTo(points[i * 2 - 2] + (points[i * 2] - points[i * 2 - 2]) * part,
                   points[i * 2 - 1] + (points[i * 2 + 1] - points[i * 2 - 1]) * part);
        break;
      }
    }
  }

  function draw(progress) {
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = PEN_WIDTH;
    ctx.strokeStyle = '#fff';
    let left = progress * totalWeight;
    for (const stroke of strokes) {
      if (left <= 0) break;
      let fraction = Math.min(left / stroke.weight, 1);
      left -= stroke.weight;
      if (stroke.easeOut) fraction = 1 - (1 - fraction) ** 3;
      tracePath(stroke, fraction);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(image, 0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';
  }

  function finish() {
    draw(1);
    canvas.classList.add('done');
  }

  function play() {
    cancelAnimationFrame(frameId);
    canvas.classList.remove('done');
    draw(0);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = () => {
      if (reduceMotion) { finish(); return; }
      const begin = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - begin) / (WRITE_SECONDS * 1000), 1);
        if (progress < 1) { draw(progress); frameId = requestAnimationFrame(tick); } else finish();
      };
      frameId = requestAnimationFrame(tick);
    };
    if (image.complete && image.naturalWidth) start(); else image.addEventListener('load', start, { once: true });
  }

  return { canvas, play, stop: () => cancelAnimationFrame(frameId) };
}
