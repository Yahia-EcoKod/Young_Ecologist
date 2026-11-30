// Экран конца игры (победа или поражение). Героя, лес и свет показывает 3D-сцена (game.js), здесь только слой интерфейса:
// сверху золотая надпись «ПОБЕДА!» (только при победе), внизу кремовая карточка с кольцом результата, очками, желудями и кнопками
// (после победы только «Главная», после поражения ещё и «Ещё раз»).
import { makeScreenRoot } from '../ui.js';

const RING_LENGTH = 2 * Math.PI * 36;   // длина окружности кольца (радиус 36 в разметке)

// Склонение по-русски: 1 очко, 2 очка, 5 очков
function plural(n, one, few, many) {
  const last2 = n % 100, last = n % 10;
  if (last2 > 10 && last2 < 15) return many;
  if (last === 1) return one;
  return last >= 2 && last <= 4 ? few : many;
}

export function createEndCard({ onAgain, onHome }) {
  const s = makeScreenRoot(`
    <div class="endBanner"><span data-t="ПОБЕДА!">ПОБЕДА!</span></div>
    <div class="endCard">
      <div class="ring">
        <svg viewBox="0 0 86 86" aria-hidden="true">
          <circle class="ringBg" cx="43" cy="43" r="36"/>
          <circle class="ringFill" cx="43" cy="43" r="36"/>
        </svg>
        <div class="ringText" id="ringText"></div>
      </div>
      <h2 class="endTitle" id="endTitle"></h2>
      <div class="endStats">
        <div class="stat"><b id="endScore"></b><span id="endScoreLabel"></span></div>
        <div class="stat"><b id="endSeeds"></b><span id="endSeedsLabel"></span></div>
      </div>
      <div class="endButtons">
        <button class="btn main" id="again">Ещё раз</button>
        <button class="btn secondary" id="home">Главная</button>
      </div>
    </div>
  `, 'overlay endScreen');
  s.$('#again').addEventListener('click', onAgain);
  s.$('#home').addEventListener('click', onHome);
  const ring = s.$('.ringFill');

  return {
    show({ won, correct, total, score, seeds }) {
      s.root.classList.toggle('won', won);
      s.root.classList.toggle('lost', !won);
      s.$('#again').style.display = won ? 'none' : '';   // после победы остаётся одна кнопка «Главная»
      s.$('#endTitle').textContent = won ? 'Ты — Юный эколог!' : 'Сердца закончились';
      s.$('#ringText').textContent = `${correct}/${total}`;
      s.$('#endScore').textContent = score.toLocaleString('ru-RU');
      s.$('#endScoreLabel').textContent = plural(score, 'очко', 'очка', 'очков');
      s.$('#endSeeds').textContent = seeds;
      s.$('#endSeedsLabel').textContent = plural(seeds, 'желудь', 'желудя', 'желудей');

      // Кольцо заполняется плавно: сначала пустое, потом до нужной доли
      ring.style.transition = 'none';
      ring.style.strokeDasharray = `0 ${RING_LENGTH}`;
      s.show();
      void ring.getBoundingClientRect();
      ring.style.transition = '';
      ring.style.strokeDasharray = `${RING_LENGTH * correct / Math.max(1, total)} ${RING_LENGTH}`;
    },
    hide() { s.hide(); },
  };
}
