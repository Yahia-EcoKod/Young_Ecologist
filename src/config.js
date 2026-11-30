
export const LANES = [-1.7, 0, 1.7];
export const TILE_LEN = 24;
export const TILE_COUNT = 5;
export const ROAD_HALF = 2.7;
export const FENCE_X = 2.95;
export const HERO_HEIGHT = 1.7;
export const SPEED_START = 8;
export const SPEED_MAX = 12;
export const SPEED_GROWTH = 0.05;

export const SKY_TOP = 0x61c5fd;
export const SKY_HORIZON = 0xceebfc;
export const FOG_NEAR = 45;
export const FOG_FAR = 80;
export const GRASS_COLOR = 0x92d46a;
export const ROAD_COLOR = 0xd9b377;
export const SCENERY_DENSITY = 0.7;

export const LIVES = 3;
export const INVULN_TIME = 1.2;
export const SEED_POINTS = 10;
export const SPAWN_Z = -70;
export const REMOVE_Z = 9;
export const ROW_GAP = 15;
export const HIT_DX = 0.8;

export const MAX_FRAME_ASPECT = 0.62;

export const HEROES = [
  { file: 'Ranger',       name: 'Яша',   show: ['Throw', 'Jump_Full_Short', 'Interact'] },
  { file: 'Knight',       name: 'Игорь', show: ['Use_Item', 'Interact', 'Jump_Full_Long'] },
  { file: 'Mage',         name: 'Женя',  show: ['Use_Item', 'Throw', 'Idle_B'] },
  { file: 'Barbarian',    name: 'Давид', show: ['Jump_Full_Long', 'PickUp', 'Throw'] },
  { file: 'Rogue',        name: 'Катя',  show: ['Jump_Full_Short', 'Idle_B', 'Interact'] },
  { file: 'Rogue_Hooded', name: 'Даша',  show: ['PickUp', 'Use_Item', 'Jump_Full_Short'] },
];
export const SHOW_FIRST_DELAY = 1.2;
export const SHOW_EVERY = 4;
export const MENU_SPIN_SPEED = 0.012;
export const MENU_SPIN_BACK_DELAY = 3;
export const MENU_SWITCH_TIME = 0.35;

export const SECTIONS = [
  { id: '1-4',  title: '1-4 классы',  name: 'Исследователь' },
  { id: '5-8',  title: '5-8 классы',  name: 'Натуралист' },
  { id: '9-11', title: '9-11 классы', name: 'Эксперт природы' },
];

export const QUESTIONS_URL = 'data/questions.json';
export const IMAGES_DIR = 'assets/images/';
export const QUESTIONS_TO_WIN = 20;
export const GATE_EVERY_ROWS = 3;
export const CORRECT_POINTS = 50;
export const GATE_WIN_W = 1.6;
export const GATE_WIN_H = 1.9;

export const FEEDBACK_TIME = 1.6;
export const TREE_GROW_TIME = 0.9;
export const END_TREE_DELAY = 0.12;
export const GRAY_MAX = 0.9;
export const GRAY_IN = 0.25;
export const GRAY_HOLD = 0.8;
export const GRAY_OUT = 2.6;

export const ANIM_FILES = ['Rig_Medium_General', 'Rig_Medium_MovementBasic'];
export const MEDAL_DY = -0.10;
export const MEDAL_Z = 0.30;
export const MEDAL_POP_DELAY = 0.5;
export const MEDAL_POP_TIME = 0.5;
export const JOY_HOP_HEIGHT = 0.28;
export const JOY_HOP_SPEED = 6;

export const SHAKE_TIME = 0.35;
export const SHAKE_POWER = 0.18;

export const WIN_GLOW_PEAK = 0.6;
export const WIN_GLOW_REST = 0.25;
export const WIN_SHINE_AT = 1.1;
export const WIN_GLITTER_FROM = 1.5;
export const WIN_GLITTER_TO = 3.2;
export const WIN_GLITTER_RATE = 8;
export const MEDAL_PULSE_SIZE = 0.35;
export const MEDAL_PULSE_TIME = 0.5;

export const PARTICLE_DRIFT = 0.5;
export const LEAF_HEIGHT = 4;
export const LEAF_COUNT = 14;
export const SPARK_COUNT = 7;
export const DUST_RATE = 7;
export const DUST_SIZE = 0.3;
export const DUST_LIFE = 0.15;
export const DUST_APPEAR = 0.5;
export const DUST_FADE = 0.1;
export const DUST_SPEED_BOOST = 0.5;
export const DUST_COLOR = 0xf5e8d2;
export const DUST_IMAGES = ['assets/fx/dust_1.png', 'assets/fx/dust_2.png', 'assets/fx/dust_3.png'];

export const SFX_FILES = {
  click: 'button_click',
  seed: 'collect_seed',
  correct: 'correct_answer',
  wrong: 'wrong_answer',
  collision: 'collision',
  victory: 'victory',
  gameOver: 'game_over',
};
export const MUSIC_FILES = {
  menu: 'music_menu',
  game: 'music_game',
};
export const MUSIC_VOLUME = 0.4;
export const SFX_VOLUME = 0.9;
