// Экран 2. «Нажми, чтобы начать».
// Телефоны не разрешают звук без касания, поэтому звук «просыпается» именно здесь.
import { makeScreenRoot } from '../ui.js';
import { unlockAudio } from '../audio.js';
import { createSignature } from '../signature.js';

export function createTapScreen(ctx) {
  const s = makeScreenRoot(`
    <div class="tapTop">
      <img class="logoImg" src="assets/logo/logo-round.png" alt="Экотоп">
      <h1 class="logo">Юный Эколог</h1>
    </div>
    <div class="verTag">v${window.APP_VERSION || '?'}</div>
  `, 'solid sky clickable tap');

  const signature = createSignature();
  s.root.appendChild(signature.canvas);

  let busy = false;
  function go() {
    if (busy) return;
    busy = true;
    unlockAudio();
    ctx.goTo('hero');
  }
  s.root.addEventListener('pointerup', go);
  window.addEventListener('keydown', (e) => {
    if (s.root.style.display !== 'none' && (e.key === 'Enter' || e.key === ' ')) go();
  });

  return {
    enter() { busy = false; s.show(); signature.play(); },
    exit() { s.hide(); signature.stop(); },
  };
}
