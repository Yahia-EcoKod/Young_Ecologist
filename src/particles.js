// Частицы: листья (верный ответ), золотые искорки (собранный желудь, блик медали), мелкие плывущие искорки (победа) и пыль из-под ног (бег).
// Каждый вид рисуется одним «пакетом» (InstancedMesh): сотня частиц стоит как один предмет, телефон не напрягается.
// Формы взяты из значков Phosphor leaf-fill и clover-fill (MIT): путь значка вшит в код, отдельные файлы не нужны.
import * as THREE from 'three';
import { PARTICLE_DRIFT, LEAF_COUNT, LEAF_HEIGHT, SPARK_COUNT, DUST_RATE, DUST_SIZE, DUST_IMAGES, DUST_COLOR, DUST_LIFE, DUST_APPEAR, DUST_FADE, DUST_SPEED_BOOST, SPEED_START, SPEED_MAX } from './config.js';
import { grayable } from './mood.js';

const LEAF_PATH = 'M223.45,40.07a8,8,0,0,0-7.52-7.52C139.8,28.08,78.82,51,52.82,94a87.09,87.09,0,0,0-12.76,49A101.72,101.72,0,0,0,46.7,175.2a4,4,0,0,0,6.61,1.43l85-86.3a8,8,0,0,1,11.32,11.32L56.74,195.94,42.55,210.13a8.2,8.2,0,0,0-.6,11.1,8,8,0,0,0,11.71.43l16.79-16.79c14.14,6.84,28.41,10.57,42.56,11.07q1.67.06,3.33.06A86.93,86.93,0,0,0,162,203.18C205,177.18,227.93,116.21,223.45,40.07Z';
const CLOVER_PATH = 'M228,120c0,22.63-6,36.72-17.93,41.87a27.3,27.3,0,0,1-11,2.13,41.75,41.75,0,0,1-8.4-.93,4.05,4.05,0,0,1-2.52-1.64,368.49,368.49,0,0,0-47.75-55.26,8,8,0,0,0-11,11.62c14.84,13.91,64.13,63.49,78.32,120.27a8,8,0,0,1-5.82,9.7A8.13,8.13,0,0,1,200,248a8,8,0,0,1-7.75-6.06c-4.12-16.47-11.65-32.48-20.46-47.09a25.85,25.85,0,0,1-1.9,7.21C164.72,214,150.63,220,128,220s-36.72-6-41.88-17.94c-5.45-12.58-.39-30.82,15-54.21.68-1,1.36-2,2-3l-3,2C82.84,158.27,68.35,164,56.89,164a27.3,27.3,0,0,1-11-2.13C34,156.72,28,142.63,28,120s6-36.72,17.93-41.88c12.59-5.45,30.83-.39,54.22,15l3,2q-1-1.5-2-3c-15.41-23.39-20.47-41.63-15-54.22C91.28,26,105.37,20,128,20s36.72,6,41.88,17.93c5.45,12.59.39,30.83-15,54.22q-1,1.53-2,3l3-2c23.39-15.41,41.63-20.47,54.22-15C222,83.28,228,97.37,228,120Z';

const LEAF_COLORS = [0x3fa040, 0x6fc25a, 0xa6d96a, 0x1f6b34, 0xfede58];   // зелёные оттенки палитры и один золотой лист
const SPARK_COLORS = [0xfede58, 0xfec742, 0xffffff];                       // золото палитры и белый блик

const AXIS_Z = new THREE.Vector3(0, 0, 1);
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);   // «невидимая» частица
const _m = new THREE.Matrix4(), _pos = new THREE.Vector3(), _scale = new THREE.Vector3();
const _q = new THREE.Quaternion(), _roll = new THREE.Quaternion(), _color = new THREE.Color();
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _dir = new THREE.Vector3();

const rand = (a, b) => a + Math.random() * (b - a);

// Белая форма из пути значка; цвет каждой частице задаётся отдельно
function shapeTexture(pathData) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.scale(64 / 256, 64 / 256);
  g.fillStyle = '#fff';
  g.fill(new Path2D(pathData));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Картинка частицы из файла (прозрачный PNG)
function imageTexture(url) {
  const tex = new THREE.TextureLoader().load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Один вид частиц. spawn() занимает свободное место, step() двигает одну частицу.
// Форма: path (путь значка) или url (картинка). aligned: «хвост» картинки смотрит вниз экрана, без кручения (пыль).
// gray: частицы сереют вместе с миром (пыль лежит на земле, как дорога).
function createEmitter(scene, camera, { path, url, max, colors, flip, aligned = false, gray = false, opacity = 1, step, sizeFn = sizeAt }) {
  const material = new THREE.MeshBasicMaterial({ map: url ? imageTexture(url) : shapeTexture(path), transparent: true, depthWrite: false, fog: false, opacity });
  if (gray) grayable(material);
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), material, max);
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  const list = Array.from({ length: max }, () => ({ alive: false, pos: new THREE.Vector3(), vel: new THREE.Vector3(), age: 0, life: 1, size: 1, roll: 0, spin: 0, phase: 0 }));
  for (let i = 0; i < max; i++) { mesh.setMatrixAt(i, ZERO); mesh.setColorAt(i, _color.set(colors[0])); }
  let cursor = 0, active = 0;

  return {
    spawn(x, y, z, vx, vy, vz, life, size) {
      for (let k = 0; k < max; k++) {
        const i = (cursor + k) % max;
        if (list[i].alive) continue;
        cursor = i + 1;
        Object.assign(list[i], { alive: true, age: 0, life, size, roll: aligned ? 0 : rand(0, 6.28), jitter: aligned ? rand(-0.25, 0.25) : 0, spin: aligned ? 0 : rand(-5, 5), phase: rand(0, 6.28) });
        list[i].pos.set(x, y, z);
        list[i].vel.set(vx, vy, vz);
        mesh.setColorAt(i, _color.set(colors[Math.floor(Math.random() * colors.length)]));
        mesh.instanceColor.needsUpdate = true;
        active++; mesh.visible = true;
        return;
      }
    },
    update(dt, drift) {
      if (!active) return;
      for (let i = 0; i < max; i++) {
        const p = list[i];
        if (!p.alive) { mesh.setMatrixAt(i, ZERO); continue; }
        p.age += dt;
        const t = p.age / p.life;
        if (t >= 1) { p.alive = false; active--; mesh.setMatrixAt(i, ZERO); continue; }
        step(p, dt, t);
        p.pos.z += drift * dt;
        if (aligned) {
          // Хвост тянется за облачком: смотрит туда, откуда оно летит (к ногам героя).
          // Направление движения берём в мире (в стороны + назад по дороге) и переводим в экранный угол.
          _dir.set(p.vel.x, 0, drift);
          if (_dir.lengthSq() > 1e-6) {
            _dir.multiplyScalar(0.2 / _dir.length());
            _a.copy(p.pos).project(camera);
            _b.copy(p.pos).add(_dir).project(camera);
            p.roll = Math.atan2(_b.y - _a.y, (_b.x - _a.x) * camera.aspect) + p.jitter;   // хвост картинки смотрит влево (угол π)
          }
        } else {
          p.roll += p.spin * dt;
        }
        const s = p.size * sizeFn(t, p);
        _scale.set(flip ? s * (0.25 + 0.75 * Math.abs(Math.cos(p.phase + p.age * 6))) : s, s, 1);   // листья «переворачиваются» в полёте
        _q.copy(camera.quaternion).multiply(_roll.setFromAxisAngle(AXIS_Z, p.roll));
        mesh.setMatrixAt(i, _m.compose(_pos.copy(p.pos), _q, _scale));
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (!active) mesh.visible = false;
    },
    clear() {
      for (let i = 0; i < max; i++) { list[i].alive = false; mesh.setMatrixAt(i, ZERO); }
      mesh.instanceMatrix.needsUpdate = true;
      active = 0; mesh.visible = false;
    },
  };
}

// Размер по ходу жизни: быстро «выскакивает», потом плавно уменьшается до нуля
const sizeAt = (t) => (t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85);


// Листья: тяжесть 4 и сопротивление воздуха 1.4 (те же числа, что в step у листьев ниже).
// Из них считаем, с какой скоростью запустить лист вверх, чтобы он поднялся ровно на нужную высоту (LEAF_HEIGHT в config.js).
const LEAF_G = 4, LEAF_K = 1.4;
const leafPeak = (v) => {   // на сколько метров поднимется лист, запущенный вверх со скоростью v
  const e = LEAF_G / (LEAF_K * v + LEAF_G), t = Math.log(1 / e) / LEAF_K;
  return ((v + LEAF_G / LEAF_K) / LEAF_K) * (1 - e) - (LEAF_G / LEAF_K) * t;
};
function leafSpeedFor(height) {   // обратная задача: какая скорость даёт нужную высоту (подбор делением пополам)
  let lo = 0, hi = 60;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (leafPeak(mid) < height) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

export function createParticles(scene, camera) {
  const leaves = createEmitter(scene, camera, {
    path: LEAF_PATH, max: LEAF_COUNT * 3, colors: LEAF_COLORS, flip: true,
    step(p, dt) { p.vel.y -= LEAF_G * dt; p.vel.multiplyScalar(1 - LEAF_K * dt); p.pos.addScaledVector(p.vel, dt); },   // лёгкая тяжесть и сопротивление воздуха: листья парят
  });
  const sparks = createEmitter(scene, camera, {
    path: CLOVER_PATH, max: SPARK_COUNT * 6, colors: SPARK_COLORS, flip: false,
    step(p, dt) { p.vel.multiplyScalar(1 - 3 * dt); p.pos.addScaledVector(p.vel, dt); },                           // искры разлетаются и тормозят
  });

  const glints = createEmitter(scene, camera, {
    path: CLOVER_PATH, max: 24, colors: SPARK_COLORS, flip: false,
    step(p, dt) { p.pos.addScaledVector(p.vel, dt); },                                                             // спокойно плывут вверх
  });

  // Пыль: три разных облачка. Хвост картинки смотрит назад по дороге, облачко уезжает вместе с землёй.
  const puffs = DUST_IMAGES.map((url) => createEmitter(scene, camera, {
    url, max: 6, colors: [DUST_COLOR], flip: false, aligned: true, gray: true, opacity: 0.92,
    // появление и исчезновение пыли в секундах (настройки DUST_APPEAR и DUST_FADE в config.js)
    sizeFn(t, p) { const a = Math.min(0.5, DUST_APPEAR / p.life), f = Math.min(0.5, DUST_FADE / p.life); return t < a ? t / a : t > 1 - f ? (1 - t) / f : 1; },
    step(p, dt) { p.vel.x *= 1 - 2.5 * dt; p.pos.x += p.vel.x * dt; p.pos.y += 0.35 * dt; },   // разлетается в стороны, тормозит и чуть поднимается
  }));
  let dustTimer = 0;

  return {
    // Бег: из-под ног героя (он на дорожке x) вылетают облачка пыли; вызывать каждый кадр, пока герой бежит
    dust(dt, x) {
      dustTimer += dt * DUST_RATE;
      while (dustTimer >= 1) {
        dustTimer--;
        const side = Math.random() < 0.5 ? -1 : 1;   // облачко летит влево или вправо от ног
        puffs[Math.floor(Math.random() * puffs.length)].spawn(x + side * rand(0.05, 0.2), 0.2, 0.1, side * rand(0.8, 1.6), 0, 0, DUST_LIFE * rand(0.85, 1.15), DUST_SIZE * rand(0.85, 1.15));
      }
    },
    // Шаг: стопа коснулась земли в точке (x, z) - из-под неё вылетает одно облачко.
    // k от 0 до 1: насколько герой разогнался (чем быстрее, тем облачко крупнее, см. DUST_SPEED_BOOST в config.js)
    step(x, z, k = 0) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const boost = 1 + DUST_SPEED_BOOST * k;
      puffs[Math.floor(Math.random() * puffs.length)].spawn(x + side * rand(0.02, 0.1), 0.2, z + 0.1, side * rand(0.8, 1.6) * boost, 0, 0, DUST_LIFE * rand(0.85, 1.15), DUST_SIZE * boost * rand(0.85, 1.15));
    },
    // Верный ответ: листья взлетают вокруг точки (x, y, z)
    leaves(x, y, z) {
      for (let i = 0; i < LEAF_COUNT; i++) {
        const a = rand(0, 6.28), v = rand(1.5, 3.5);
        leaves.spawn(x, y, z, Math.cos(a) * v, leafSpeedFor(LEAF_HEIGHT * rand(0.35, 1)), Math.sin(a) * v * 0.6, rand(1.0, 1.5), rand(0.45, 0.7));
      }
    },
    // Золотые искорки разлетаются (желудь собран; scale меньше 1 - искорки мельче и медленнее, например на медали)
    sparks(x, y, z, scale = 1) {
      for (let i = 0; i < SPARK_COUNT; i++) {
        const a = rand(0, 6.28), v = rand(2.5, 4.5) * scale;
        sparks.spawn(x, y, z, Math.cos(a) * v, (Math.sin(a) * v * 0.8 + 1) * scale, rand(-1, 1) * scale, rand(0.35, 0.55), rand(0.25, 0.4) * scale);
      }
    },
    // Победа: одна мелкая искорка медленно поднимается вверх от точки (x, y, z)
    glitter(x, y, z) {
      glints.spawn(x, y, z, rand(-0.15, 0.15), rand(0.25, 0.5), rand(-0.1, 0.1), rand(1.4, 2.0), rand(0.1, 0.18));
    },
    // drift: на сколько движется мир (скорость бега); частицы уезжают назад вместе с ним, но не полностью
    update(dt, drift = 0) {
      const d = drift * PARTICLE_DRIFT;
      leaves.update(dt, d);
      sparks.update(dt, d);
      glints.update(dt, d);
      for (const e of puffs) e.update(dt, drift);   // пыль едет назад вместе с дорогой полностью
    },
    clear() { leaves.clear(); sparks.clear(); glints.clear(); for (const e of puffs) e.clear(); },
  };
}
