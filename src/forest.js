import * as THREE from 'three';
import { QUESTIONS_TO_WIN, TREE_GROW_TIME, END_TREE_DELAY } from './config.js';
import { KINDS, instance } from './nature.js';

const TREE_UNIT = 0.5;

function makeTree(models, i) {
  const g = new THREE.Group();
  const tree = instance(models, KINDS.planted.files[i % KINDS.planted.files.length]);
  tree.scale.setScalar(TREE_UNIT);
  g.add(tree);
  return g;
}

const SIZES = [1.5, 0.95, 1.25, 1.7, 1.05, 1.4];
const PLANT_Z = -22;
const GONE_Z = 11;

function endSlot(i) {
  const side = i % 2 ? 1 : -1, r = Math.floor(i / 2);
  const z = -5 - r * 3.2;
  return { x: side * 0.167 * (5.4 - z) * (0.8 + (r % 3) * 0.08), z, s: 0.9 + r * 0.12 };
}

const easeOutBack = (t) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);

export function createForest(scene, models) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);
  const trees = [];
  for (let i = 0; i < QUESTIONS_TO_WIN; i++) {
    const group = makeTree(models, i);
    group.visible = false;
    root.add(group);
    trees.push({ group, size: 1, t: 0, delay: 0, active: false, moving: false });
  }
  let layout = 'game', planted = 0;

  function start(i, delay, p, moving) {
    const tree = trees[i];
    tree.moving = moving;
    tree.group.position.set(p.x, -0.03, p.z);
    tree.group.rotation.y = i * 2.1;
    tree.group.scale.setScalar(0.001);
    tree.size = p.s; tree.t = 0; tree.delay = delay; tree.active = true;
    tree.group.visible = false;
  }
  function hideAll() {
    trees.forEach((t) => { t.active = false; t.moving = false; t.group.visible = false; });
  }

  return {
    reset() { layout = 'game'; planted = 0; hideAll(); root.visible = true; },
    hide() { hideAll(); root.visible = false; },
    plant() {
      if (planted >= trees.length) return;
      const i = planted++;
      const s = SIZES[i % SIZES.length] * (0.92 + Math.random() * 0.16);
      const side = i % 2 ? 1 : -1;
      start(i, 0, { x: side * (3.5 + s + Math.random() * 0.5), z: PLANT_Z, s }, true);
    },
    showAtEnd(n) {
      layout = 'end'; hideAll();
      for (let i = 0; i < Math.min(n, trees.length); i++) start(i, i * END_TREE_DELAY, endSlot(i), false);
    },
    update(dt, speed = 0) {
      for (const tree of trees) {
        if (tree.moving) {
          tree.group.position.z += speed * dt;
          if (tree.group.position.z > GONE_Z) { tree.moving = false; tree.active = false; tree.group.visible = false; continue; }
        }
        if (!tree.active) continue;
        if (tree.delay > 0) { tree.delay -= dt; continue; }
        tree.group.visible = true;
        tree.t = Math.min(1, tree.t + dt / TREE_GROW_TIME);
        tree.group.scale.setScalar(Math.max(0.001, tree.size * easeOutBack(tree.t)));
        if (tree.t >= 1) tree.active = false;
      }
    },
  };
}
