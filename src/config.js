// Все настройки игры в одном месте. Числа можно менять.

export const LANES = [-1.7, 0, 1.7];   // положение трёх дорожек по ширине
export const TILE_LEN = 24;            // длина одного куска дороги
export const TILE_COUNT = 5;           // сколько кусков дороги одновременно
export const ROAD_HALF = 2.7;          // половина ширины дороги
export const FENCE_X = 2.95;           // где стоят заборы
export const HERO_HEIGHT = 1.7;        // рост героя в мире игры
export const SPEED_START = 8;          // стартовая скорость
export const SPEED_MAX = 12;           // максимальная скорость
export const SPEED_GROWTH = 0.05;      // на сколько растёт скорость за секунду

// Цвета мира (палитра из game-spec-v2.md)
export const SKY_TOP = 0x61c5fd;       // небо вверху
export const SKY_HORIZON = 0xceebfc;   // небо у горизонта (в этот же цвет уходит туман вдали)
// Туман: чем БОЛЬШЕ числа, тем дальше он начинается и тем он слабее. Дальше FOG_FAR всё полностью растворяется в цвет горизонта.
// FOG_NEAR — где туман начинается (рядом с героем его нет). FOG_FAR — где скрывает всё полностью (не больше 120, это дальность камеры).
// Нужно совсем без тумана: FOG_NEAR = 100, FOG_FAR = 120. Было: 28 и 90.
export const FOG_NEAR = 45;
export const FOG_FAR = 80;
export const GRASS_COLOR = 0x92d46a;   // трава (светлая полоса; тёмная считается от неё в world.js)
export const ROAD_COLOR = 0xd9b377;    // дорога (тот же тёплый тон земли, что у тропы в главном меню)
export const SCENERY_DENSITY = 0.7;     // сколько деревьев, кустов и цветов по бокам (1 = самый густой лес; если на телефоне мало кадров, уменьшите)

// Препятствия, семена, сердца
export const LIVES = 3;                // сколько сердец у игрока
export const INVULN_TIME = 1.2;        // сколько секунд герой мерцает после удара (в это время сердце не теряется)
export const SEED_POINTS = 10;         // очков за одно семя
export const SPAWN_Z = -70;            // где вдалеке появляются предметы
export const REMOVE_Z = 9;             // где предметы исчезают (уже позади героя)
export const ROW_GAP = 15;             // расстояние между «рядами» предметов на дороге
export const HIT_DX = 0.8;             // насколько близко по ширине герой должен быть к предмету

// Ширина игрового окна не больше 62% его высоты (на ноутбуке игра идёт узкой колонкой по центру)
export const MAX_FRAME_ASPECT = 0.62;

// Герои: имя файла в assets/models/heroes и имя на экране (имена можно менять здесь)
export const HEROES = [
  // show: «номера» героя на экране выбора (названия анимаций из набора KayKit). Их можно менять местами и добавлять.
  { file: 'Ranger',       name: 'Яша',   show: ['Throw', 'Jump_Full_Short', 'Interact'] },
  { file: 'Knight',       name: 'Игорь', show: ['Use_Item', 'Interact', 'Jump_Full_Long'] },
  { file: 'Mage',         name: 'Женя',  show: ['Use_Item', 'Throw', 'Idle_B'] },
  { file: 'Barbarian',    name: 'Давид', show: ['Jump_Full_Long', 'PickUp', 'Throw'] },
  { file: 'Rogue',        name: 'Катя',  show: ['Jump_Full_Short', 'Idle_B', 'Interact'] },
  { file: 'Rogue_Hooded', name: 'Даша',  show: ['PickUp', 'Use_Item', 'Jump_Full_Short'] },
];
export const SHOW_FIRST_DELAY = 1.2;   // через сколько секунд после выбора героя он показывает первый «номер»
export const SHOW_EVERY = 4;           // как часто (секунд) герой показывает новый «номер», если ничего не нажимать
export const MENU_SPIN_SPEED = 0.012;     // на сколько радиан поворачивается герой на каждый пиксель движения пальца
export const MENU_SPIN_BACK_DELAY = 3;    // через сколько секунд после отпускания герой плавно разворачивается к игроку
export const MENU_SWITCH_TIME = 0.35;     // сколько секунд герои меняются местами

// Разделы по классам
export const SECTIONS = [
  { id: '1-4',  title: '1-4 классы',  name: 'Исследователь' },
  { id: '5-8',  title: '5-8 классы',  name: 'Натуралист' },
  { id: '9-11', title: '9-11 классы', name: 'Эксперт природы' },
];

// Задания (ворота с вопросами)
export const QUESTIONS_URL = 'data/questions.json';   // откуда читаем вопросы
export const IMAGES_DIR = 'assets/images/';           // папка с картинками (пути в вопросах считаются от неё)
export const QUESTIONS_TO_WIN = 20;    // сколько заданий нужно пройти до победы
export const GATE_EVERY_ROWS = 3;      // сколько рядов с препятствиями между воротами
export const CORRECT_POINTS = 50;      // очков за правильный ответ
export const GATE_WIN_W = 1.6;         // ширина окна ворот
export const GATE_WIN_H = 1.9;         // высота окна ворот

// Лес, ошибки, конец игры
export const FEEDBACK_TIME = 1.6;      // сколько секунд показываем красное/зелёное после ответа
export const TREE_GROW_TIME = 0.9;     // сколько секунд растёт одно дерево
export const END_TREE_DELAY = 0.12;    // на экране конца: пауза между деревьями (лес вырастает по очереди)
export const GRAY_MAX = 0.9;           // насколько серым становится мир при ошибке (1 = совсем чёрно-белый)
export const GRAY_IN = 0.25;           // за сколько секунд мир сереет
export const GRAY_HOLD = 0.8;          // сколько секунд мир остаётся серым
export const GRAY_OUT = 2.6;           // за сколько секунд цвет возвращается

// Анимации, медаль и радость героя
// Файлы с анимациями из папки assets/models/anim (без .glb). Нужны ещё анимации из набора KayKit?
// Добавьте сюда имя файла и положите его в ту папку.
export const ANIM_FILES = ['Rig_Medium_General', 'Rig_Medium_MovementBasic'];
export const MEDAL_DY = -0.10;         // на сколько медаль ниже кости груди (отрицательное число = ниже)
export const MEDAL_Z = 0.30;           // насколько медаль выдвинута вперёд от героя (если «тонет» в теле, увеличьте)
export const MEDAL_POP_DELAY = 0.5;    // через сколько секунд после начала финиша появляется медаль
export const MEDAL_POP_TIME = 0.5;     // за сколько секунд медаль «вырастает»
export const JOY_HOP_HEIGHT = 0.28;    // запасной вариант: высота подпрыгивания, если нет анимации прыжка
export const JOY_HOP_SPEED = 6;        // запасной вариант: как часто подпрыгивает

// Тряска камеры при ударе в ограждение или падении в дыру
export const SHAKE_TIME = 0.35;        // сколько секунд длится тряска
export const SHAKE_POWER = 0.18;       // насколько сильно (в метрах мира; 0.1 - еле заметно, 0.3 - сильно)

// Экран победы: свечение за героем, блик на медали, искорки (всё длится около 3 секунд и затихает)
export const WIN_GLOW_PEAK = 0.6;      // яркость свечения в самый яркий момент (0 - нет, 1 - очень ярко)
export const WIN_GLOW_REST = 0.25;     // яркость свечения, когда всё успокоилось
export const WIN_SHINE_AT = 1.1;       // на какой секунде медаль «вспыхивает» (она появляется к 1.0)
export const WIN_GLITTER_FROM = 1.5;   // с какой секунды вокруг героя появляются искорки
export const WIN_GLITTER_TO = 3.2;     // до какой секунды
export const WIN_GLITTER_RATE = 8;     // сколько искорок в секунду
export const MEDAL_PULSE_SIZE = 0.35;  // насколько медаль увеличивается при вспышке (0.35 = на треть)
export const MEDAL_PULSE_TIME = 0.5;   // сколько секунд длится вспышка медали

// Частицы (листья при верном ответе, искорки при сборе желудя)
export const PARTICLE_DRIFT = 0.5;     // насколько частицы уезжают назад вместе с дорогой (0 - висят на месте, 1 - как земля)
export const LEAF_HEIGHT = 4;         // на сколько метров вверх взлетает самый высокий лист (меньше - листья не заходят под окно вопроса)
export const LEAF_COUNT = 14;          // сколько листьев взлетает за верный ответ
export const SPARK_COUNT = 7;          // сколько искорок вспыхивает за один желудь
export const DUST_RATE = 7;            // запасной вариант: облачков в секунду, если не нашлись кости стоп (обычно пыль идёт в момент шага)
export const DUST_SIZE = 0.3;                // длина облачка пыли вместе с хвостом, в метрах
export const DUST_LIFE = 0.15;               // сколько секунд живёт облачко пыли (дольше - длиннее шлейф)
export const DUST_APPEAR = 0.5;        // за сколько секунд облачко «вырастает» (меньше - появляется резче)
export const DUST_FADE = 0.1;                // за сколько секунд облачко исчезает в конце жизни (больше - плавнее)
export const DUST_SPEED_BOOST = 0.5;   // насколько пыль крупнее и разлетается шире на максимальной скорости (0 - не зависит от скорости, 0.5 = на 50% больше)
export const DUST_COLOR = 0xf5e8d2;           // оттенок пыли: картинка умножается на него (0xffffff - как в файле, темнее/теплее - ближе к цвету земли)
export const DUST_IMAGES = ['assets/fx/dust_1.png', 'assets/fx/dust_2.png', 'assets/fx/dust_3.png'];   // картинки облачков

// Звуки и музыка (файлы лежат в assets/audio/sfx и assets/audio/music, формат mp3)
export const SFX_FILES = {
  click: 'button_click',       // нажатие кнопки
  seed: 'collect_seed',        // собрано семя
  correct: 'correct_answer',   // верный ответ
  wrong: 'wrong_answer',       // неверный ответ
  collision: 'collision',      // удар в ограждение или падение в дыру
  victory: 'victory',          // победа
  gameOver: 'game_over',       // проигрыш
};
export const MUSIC_FILES = {
  menu: 'music_menu',          // музыка в меню
  game: 'music_game',          // музыка в игре
};
export const MUSIC_VOLUME = 0.4;   // громкость музыки (0 - тишина, 1 - максимум)
export const SFX_VOLUME = 0.9;     // громкость звуков
