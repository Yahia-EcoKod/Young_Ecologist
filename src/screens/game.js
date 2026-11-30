import * as THREE from 'three';
import { setCameraMode, shakeCamera, updateShake } from '../cameraRig.js';
import { state } from '../state.js';
import {
  LANES, SPEED_START, SPEED_MAX, SPEED_GROWTH, LIVES, INVULN_TIME, SEED_POINTS,
  QUESTIONS_TO_WIN, GATE_EVERY_ROWS, CORRECT_POINTS,
  FEEDBACK_TIME, JOY_HOP_HEIGHT, JOY_HOP_SPEED,
} from '../config.js';
import { createTrack } from '../obstacles.js';
import { createGates } from '../gates.js';
import { pickQuestions, prepareQuestion, imagesOf } from '../questions.js';
import { preloadImages } from '../images.js';
import { createMedal } from '../medal.js';
import { createParticles } from '../particles.js';
import { createWinFx } from '../winFx.js';
import { playSfx, playMusic, stopMusic } from '../audio.js';
import { createHud } from './hud.js';
import { createEndCard } from './endCard.js';

export function createGameScreen(ctx) {
  const track = createTrack(ctx.scene);
  const gates = createGates(ctx.scene);
  const medal = createMedal();
  const particles = createParticles(ctx.scene, ctx.camera);
  const winFx = createWinFx(ctx.scene, particles, medal);
  let hero = null;
  let feet = [];
  const _fp = new THREE.Vector3();
  let laneIndex = 1, heroX = 0, speed = SPEED_START, hintTimer = 0;
  let lives = LIVES, score = 0, seeds = 0, invuln = 0, finished = false;
  let freeze = 0;
  let paused = false;
  let queue = [], gatesSpawned = 0, rowsSinceGate = 0, answered = 0, correctCount = 0;
  let shownGate = null, waiting = false, runToken = 0;
  let feedback = 0;
  let ending = null;
  let endWon = false, endTime = 0;

  const hud = createHud({
    lives: LIVES,
    onPause() { paused = true; stopMusic(); },
    onResume() { paused = false; playMusic('game'); },
    onExit() { ctx.goTo('hero'); },
  });
  const endCard = createEndCard({
    onAgain() { startRun(); },
    onHome() { ctx.goTo('hero'); },
  });

  function renderHud() {
    hud.setScore(score);
    hud.setProgress(answered, queue.length || QUESTIONS_TO_WIN);
    hud.setLives(lives);
  }

  function showGateUi(q) {
    hud.showQuestion(q, laneIndex);
    hud.setHint('fade');
  }
  function showFeedbackUi(q, lane) {
    if (!shownGate || shownGate.q !== q) showGateUi(q);
    shownGate = null;
    feedback = FEEDBACK_TIME;
    hud.showResult(q, lane);
  }

  function scheduleEnd(won, delay) {
    if (ending || finished) return;
    ending = { won, t: delay };
  }

  function endRun(won) {
    finished = true; ending = null; feedback = 0; freeze = 0;
    stopMusic(); playSfx(won ? 'victory' : 'gameOver');
    hud.hideQuestion(); shownGate = null;
    gates.clear(); track.clear();
    ctx.mood.reset();
    ctx.world.hide();
    ctx.menuStage.show();
    setCameraMode(ctx.camera, 'end');
    hero.root.visible = true;
    hero.root.position.set(0, 0, 0);
    hero.root.rotation.set(0, 0, 0);
    hero.root.scale.setScalar(1);
    hero.mixer.timeScale = 1;
    endWon = won; endTime = 0;
    particles.clear();
    if (won) {
      hero.setPose(hero.hasJoyClip ? 'joy' : 'idle');
      medal.attach(hero.root, hero.chest);
      winFx.start();
    } else {
      hero.setPose('idle');
    }
    ctx.forest.showAtEnd(correctCount);
    hud.setHint('off');
    hud.setTopVisible(false);
    endCard.show({ won, correct: correctCount, total: queue.length, score, seeds });
  }

  function loseHeart(force = false) {
    if (finished || ending) return;
    if (!force && invuln > 0) return;
    lives--;
    playSfx(force ? 'wrong' : 'collision');
    if (!force) shakeCamera();
    renderHud();
    if (lives <= 0) {
      invuln = 0; hero.root.visible = true;
      const len = hero.death() ? hero.clipLength('Death_A') : 0;
      freeze = 999;
      scheduleEnd(false, Math.max(len + 0.3, force ? FEEDBACK_TIME : 0.5));
    } else if (force) {
      invuln = INVULN_TIME;
    } else if (hero.hitB()) {
      freeze = hero.clipLength('Hit_B');
    }
  }

  async function startRun() {
    const token = ++runToken;
    playMusic('game');
    waiting = true; paused = false; ending = null; feedback = 0; freeze = 0;
    endCard.hide(); hud.closeDialog(); hud.hideQuestion(); shownGate = null;
    hud.setTopVisible(true); hud.setHint('off');
    gates.clear(); track.clear(); particles.clear(); winFx.stop();
    hero.root.visible = false;
    medal.detach(); endWon = false;
    ctx.world.hide();
    ctx.menuStage.hide();
    ctx.mood.reset();
    ctx.forest.reset();
    setCameraMode(ctx.camera, 'game');
    hud.setWait('Загрузка заданий…');

    queue = pickQuestions(ctx.questions, state.section, QUESTIONS_TO_WIN).map(prepareQuestion);
    lives = LIVES; score = 0; seeds = 0; invuln = 0; answered = 0; correctCount = 0;
    renderHud();
    if (!queue.length) { hud.setWait('Для этого раздела пока нет заданий'); return; }
    await preloadImages(queue.flatMap(imagesOf));
    if (token !== runToken) return;
    hud.setWait(null);

    gatesSpawned = 0; rowsSinceGate = 0;
    laneIndex = 1; heroX = 0; speed = SPEED_START; hintTimer = 0;
    hero.root.visible = true;
    hero.root.position.set(0, 0, 0);
    hero.root.scale.setScalar(1);
    hero.root.rotation.set(0, Math.PI, 0);
    hero.mixer.timeScale = 1;
    hero.setPose('run');
    findFeet();
    ctx.world.show();
    track.reset();
    hud.setHint('on');
    finished = false;
    waiting = false;
  }

  function moveLane(dir) {
    if (finished || waiting || paused || freeze > 0) return;
    laneIndex = THREE.MathUtils.clamp(laneIndex + dir, 0, 2);
    hud.setHint('fade');
    hud.setLane(laneIndex);
  }

  const events = {
    onSeed(at) { if (ending) return; score += SEED_POINTS; seeds++; playSfx('seed'); particles.sparks(at.x, at.y, at.z); renderHud(); },
    onHit() { loseHeart(); },
    wantGate() { return !ending && gatesSpawned < queue.length && rowsSinceGate >= GATE_EVERY_ROWS; },
    spawnGate(z) { gates.spawn(queue[gatesSpawned++], z); rowsSinceGate = 0; },
    onRow() { rowsSinceGate++; },
    onGate(q, lane) {
      if (ending || finished) return;
      const ok = lane === q.correctLane;
      answered++;
      gates.reveal(q, lane);
      showFeedbackUi(q, lane);
      if (ok) {
        correctCount++; score += CORRECT_POINTS;
        playSfx('correct');
        ctx.forest.plant();
        hud.flash('good');
        particles.leaves(hero.root.position.x, 1.2, 0);
      } else {
        ctx.mood.sadden();
        hud.flash('bad');
        loseHeart(true);
      }
      renderHud();
      if (!ending && answered >= queue.length) scheduleEnd(true, FEEDBACK_TIME);
    },
  };


  function findFeet() {
    feet = [];
    hero.root.traverse((o) => {
      if (o.isBone && /foot/i.test(o.name) && !/toe/i.test(o.name)) feet.push({ bone: o, y: null, dy: 0, min: 1e9, max: -1e9, cool: 0 });
    });
  }
  function footDust(dt) {
    if (!feet.length) { particles.dust(dt, heroX); return; }
    const k = Math.max(0, Math.min(1, (speed - SPEED_START) / (SPEED_MAX - SPEED_START)));
    for (const f of feet) {
      f.bone.getWorldPosition(_fp);
      f.cool -= dt;
      if (f.y !== null) {
        const dy = _fp.y - f.y;
        f.min = Math.min(f.min, _fp.y); f.max = Math.max(f.max, _fp.y);
        const low = _fp.y < f.min + 0.35 * (f.max - f.min);
        if (f.dy < 0 && dy >= 0 && low && f.max - f.min > 0.04 && f.cool <= 0) {
          particles.step(_fp.x, _fp.z, k);
          f.cool = 0.1;
        }
        f.dy = dy;
      }
      f.y = _fp.y;
    }
  }

  return {
    enter() {
      setCameraMode(ctx.camera, 'game');
      hero = ctx.heroes[state.heroIndex];
      ctx.scene.add(hero.root);
      hud.show();
      ctx.input.setHandlers({
        swipe: (dir) => moveLane(dir),
        tap: (side) => moveLane(side),
        key: (dir) => moveLane(dir),
      });
      startRun();
    },
    exit() {
      runToken++; waiting = false; paused = false;
      ctx.input.clear();
      ending = null; feedback = 0; freeze = 0;
      medal.detach();
      track.clear();
      gates.clear();
      particles.clear(); winFx.stop();
      hud.closeDialog();
      hud.hideQuestion();
      ctx.mood.reset();
      ctx.forest.hide();
      ctx.menuStage.hide();
      if (hero) { ctx.scene.remove(hero.root); hero.root.visible = true; hero.root.position.y = 0; hero.mixer.timeScale = 1; }
      ctx.world.hide();
      endCard.hide();
      hud.hide();
    },
    update(dt) {
      if (waiting || paused) return;
      ctx.forest.update(dt, (finished || freeze > 0) ? 0 : speed);
      particles.update(dt, (finished || freeze > 0) ? 0 : speed);
      updateShake(ctx.camera, dt);
      hud.tickScore(dt);
      if (finished) {
        hero.mixer.update(dt);
        if (endWon) {
          endTime += dt;
          if (!hero.hasJoyClip) hero.root.position.y = Math.abs(Math.sin(endTime * JOY_HOP_SPEED)) * JOY_HOP_HEIGHT;
          medal.update(dt);
          winFx.update(dt);
        }
        return;
      }

      if (freeze > 0) {
        freeze -= dt;
        ctx.mood.update(dt);
        if (feedback > 0) { feedback -= dt; if (feedback <= 0) { feedback = 0; hud.hideQuestion(); } }
        hero.mixer.timeScale = 1;
        hero.mixer.update(dt);
        if (ending) { ending.t -= dt; if (ending.t <= 0) endRun(ending.won); }
        return;
      }

      hintTimer += dt;
      if (hintTimer > 8) hud.setHint('fade');

      ctx.mood.update(dt);
      speed = Math.min(SPEED_MAX, speed + SPEED_GROWTH * dt);
      ctx.world.update(dt, speed);

      const diff = LANES[laneIndex] - heroX;
      heroX += diff * Math.min(1, 12 * dt);
      hero.root.position.x = heroX;
      hero.root.rotation.y = Math.PI - diff * 0.25;
      hero.root.rotation.z = -diff * 0.06;

      track.update(dt, speed, heroX, events);
      if (finished) return;
      gates.update(dt, speed, heroX, events);
      if (finished) return;

      if (feedback > 0) {
        feedback -= dt;
        if (feedback <= 0) { feedback = 0; hud.hideQuestion(); }
      } else {
        const g = gates.next();
        if (g !== shownGate) {
          shownGate = g;
          if (g) showGateUi(g.q); else hud.hideQuestion();
        }
      }

      if (invuln > 0) {
        invuln -= dt;
        hero.root.visible = invuln <= 0 ? true : Math.floor(invuln / 0.08) % 2 === 0;
      }

      hero.mixer.timeScale = speed / 10;
      hero.mixer.update(dt);
      footDust(dt);

      if (ending) {
        ending.t -= dt;
        if (ending.t <= 0) endRun(ending.won);
      }
    },
  };
}
