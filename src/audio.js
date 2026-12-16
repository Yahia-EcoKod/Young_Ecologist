import { SFX_FILES, MUSIC_FILES, MUSIC_VOLUME, SFX_VOLUME } from './config.js';

let ctx = null;
let master = null;
const buffers = {};
const KEY = 'ecolog_music_on';

try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {  }

function getCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = SFX_VOLUME;
    master.connect(ctx.destination);
  } catch (e) { ctx = null; }
  return ctx;
}

export function unlockAudio() {
  const c = getCtx();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
}

function decode(c, data) {
  return new Promise((resolve, reject) => c.decodeAudioData(data, resolve, reject));
}

export async function loadSounds(onProgress) {
  const c = getCtx();
  const names = Object.keys(SFX_FILES);
  let done = 0;
  await Promise.all(names.map(async (name) => {
    try {
      if (!c) return;
      const res = await fetch(`assets/audio/sfx/${SFX_FILES[name]}.mp3`);
      if (!res.ok) throw new Error(res.status);
      buffers[name] = await decode(c, await res.arrayBuffer());
    } catch (e) {
      console.warn('Звук не загрузился:', SFX_FILES[name], e);
    }
    done++;
    if (onProgress) onProgress(done / names.length);
  }));
}

export function playSfx(name) {
  const c = ctx;
  const buf = buffers[name];
  if (!c || !buf) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  const src = c.createBufferSource();
  src.buffer = buf;
  src.connect(master);
  src.start(0);
}

const music = new Audio();
music.loop = true;
music.preload = 'auto';
music.volume = MUSIC_VOLUME;

let wanted = null;
let on = true;
try { on = localStorage.getItem(KEY) !== '0'; } catch (e) {  }

function startWanted() {
  if (!wanted || !on) return;
  const src = `assets/audio/music/${MUSIC_FILES[wanted]}.mp3`;
  if (!music.src.endsWith(src)) music.src = src;
  if (music.paused) music.play().catch(() => {});
}

export function playMusic(name) {
  wanted = name;
  startWanted();
}
export function stopMusic() {
  wanted = null;
  music.pause();
}
export function isMusicOn() { return on; }
export function setMusicOn(value) {
  on = !!value;
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {  }
  if (on) startWanted(); else music.pause();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) music.pause(); else startWanted();
});

document.addEventListener('pointerdown', (e) => {
  if (e.target.closest && e.target.closest('button')) playSfx('click');
});
