import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { HEROES, HERO_HEIGHT, ANIM_FILES } from './config.js';
import { addRimLight, makeShadow } from './heroLook.js';

export async function loadHeroes(onProgress) {
  const loader = new GLTFLoader();
  const total = HEROES.length + ANIM_FILES.length;
  let done = 0;
  const load = (url) => new Promise((resolve, reject) => {
    loader.load(url, (g) => { done++; onProgress(done / total); resolve(g); }, undefined,
      () => reject(new Error('Не удалось загрузить ' + url)));
  });

  const loaded = await Promise.all([
    ...ANIM_FILES.map((f) => load(`assets/models/anim/${f}.glb`)),
    ...HEROES.map((h) => load(`assets/models/heroes/${h.file}.glb`)),
  ]);
  const gltfs = loaded.slice(ANIM_FILES.length);
  const clips = loaded.slice(0, ANIM_FILES.length).flatMap((g) => g.animations);
  console.info('Анимации в наборе:', clips.map((c) => c.name).join(', '));
  const byName = new Map(clips.map((c) => [c.name, c]));
  const need = (name) => {
    const c = byName.get(name);
    if (!c) throw new Error('Нет анимации ' + name);
    return c;
  };
  const idleClip = need('Idle_A');
  const runClip = need('Running_A');                   
  const joyClip = byName.get('Jump_Full_Short') || null;

  return gltfs.map((gltf, i) => {
    const model = gltf.scene;
    model.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });

    const box = new THREE.Box3().setFromObject(model);
    const h = box.max.y - box.min.y;
    const k = h > 0.1 ? HERO_HEIGHT / h : 1;
    model.scale.setScalar(k);
    model.position.y = -box.min.y * k;

    const root = new THREE.Group();
    addRimLight(model);
    root.add(model);
    root.add(makeShadow());

    const mixer = new THREE.AnimationMixer(model);
    const poses = { idle: mixer.clipAction(idleClip), run: mixer.clipAction(runClip) };
    if (joyClip) poses.joy = mixer.clipAction(joyClip);
    const once = new Map();
    let current = null;
    let wanted = poses.idle;
    let playing = null;

    function crossTo(next, fade) {
      if (current === next) return;
      next.reset().fadeIn(fade).play();
      if (current) current.fadeOut(fade);
      current = next;
    }
    mixer.addEventListener('finished', (e) => {
      if (e.action !== playing) return;
      playing = null;
      crossTo(wanted, 0.2);
    });

    return {
      name: HEROES[i].name,
      root,
      mixer,
      chest: model.getObjectByName('chest') || model,
      hasJoyClip: !!joyClip,
      setPose(pose) {
        wanted = poses[pose] || poses.idle;
        playing = null;
        crossTo(wanted, 0.2);
      },
      playOnce(name, fade = 0.15, hold = false) {
        const clip = byName.get(name);
        if (!clip) return false;
        let a = once.get(name);
        if (!a) {
          a = mixer.clipAction(clip);
          a.setLoop(THREE.LoopOnce, 1);
          a.clampWhenFinished = true;
          once.set(name, a);
        }
        if (playing === a) { a.reset().play(); return true; }
        playing = a;
        crossTo(a, fade);
        if (hold) playing = null;
        return true;
      },
      clipLength(name) { const c = byName.get(name); return c ? c.duration : 0; },
      hitB() { return this.playOnce('Hit_B', 0.05); },
      death() { return this.playOnce('Death_A', 0.1, true); },
    };
  });
}
