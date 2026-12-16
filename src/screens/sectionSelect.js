import { makeScreenRoot } from '../ui.js';
import { setCameraMode } from '../cameraRig.js';
import { state } from '../state.js';
import { SECTIONS } from '../config.js';
import { playMusic } from '../audio.js';

const canvas = document.getElementById('game');

export function createSectionSelectScreen(ctx) {
  const cards = SECTIONS.map((sec, i) => `
    <button class="card" data-id="${sec.id}">
      <img src="assets/ui/board-${i + 1}.webp" alt="">
      <span class="cardText">
        <span class="cardTitle">${sec.title}</span>
        <span class="cardName">${sec.name}</span>
      </span>
    </button>`).join('');
  const s = makeScreenRoot(`
    <div class="sign"><img src="assets/ui/sign.webp" alt=""><h2>Выбери<br>свой класс</h2></div>
    <div class="cards">${cards}</div>
    <button class="btn main small" id="home"><span class="ic ic-house"></span>Главная</button>
  `, 'overlay fx');

  s.root.querySelectorAll('.card').forEach((el) => {
    el.addEventListener('click', () => {
      state.section = el.dataset.id;
      ctx.goTo('game');
    });
  });
  s.$('#home').addEventListener('click', () => ctx.goTo('hero'));

  return {
    enter() {
      ctx.menuStage.show();
      setCameraMode(ctx.camera, 'menu');
      playMusic('menu');
      canvas.classList.add('blurred');
      s.show();
    },
    exit() { canvas.classList.remove('blurred'); ctx.menuStage.hide(); s.hide(); },
    update() {},
  };
}
