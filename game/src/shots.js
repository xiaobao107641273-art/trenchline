// shots.js — dossier screenshot scenes (?shot=1..4), real game state
// rendered by the same draw path: cover lane capture, full-sheet aim,
// mid-slide sweeping, end settlement scoreboard.
import { HOUSE } from './config.js';
import { makeStone } from './stones.js';

function stone(g, team, x, y, angle = 0.4) {
  const s = makeStone(team, x, y); s.thrown = true; s.angle = angle; g.stones.push(s); return s;
}
function trench(g, team, pts, depth = 2) {
  for (let i = 0; i < pts.length - 1; i++)
    g.trenches.segs.push({ x1: pts[i][0], y1: pts[i][1], x2: pts[i + 1][0], y2: pts[i + 1][1], team, stoneId: 9000 + i, born: -99, depth });
}
export function applyShot(g, n) {
  g.stones = []; g.trenches.segs = [];
  if (n === 1) { // cover: GOLD draw captured by RED's trench, veering wide of the house
    g.end = 3; g.score = [2, 3]; g.hammer = 1; g.thrown = [4, 4]; g.phase = 'sliding';
    trench(g, 0, [[470, 470], [600, 448], [730, 428], [850, 404], [940, 372], [1006, 330]], 3);
    trench(g, 0, [[520, 300], [660, 316], [800, 330], [910, 340]], 1);
    stone(g, 0, HOUSE.x - 18, HOUSE.y + 14); stone(g, 0, HOUSE.x + 58, HOUSE.y - 66);
    stone(g, 1, HOUSE.x - 96, HOUSE.y + 88); stone(g, 1, HOUSE.x + 112, HOUSE.y + 40);
    stone(g, 0, 852, 300); stone(g, 1, 700, 520);
    g.moving = stone(g, 1, 856, 400, 1.1); g.moving.vx = 150; g.moving.vy = -42;
    g.sweeping = true;
    // broadcast push-in: house + trench action fill the cover, no empty ice
    g.camera = { cx: 762, cy: 382, scale: 1.32 };
    g.sweeping = false;
    g.captureDemo = true;
    g.message = 'GOLD meant the button. RED\'s glass lane had other plans.';
  } else if (n === 2) { // full sheet, aiming with predicted curl
    g.end = 2; g.score = [1, 1]; g.hammer = 0; g.thrown = [3, 4]; g.phase = 'aim'; g.turn = 0;
    trench(g, 1, [[430, 300], [580, 322], [720, 344], [840, 356]], 2);
    trench(g, 0, [[460, 452], [620, 436], [770, 420], [890, 402]], 2);
    stone(g, 1, HOUSE.x - 30, HOUSE.y - 26); stone(g, 0, HOUSE.x + 66, HOUSE.y + 52);
    stone(g, 1, 852, 452); stone(g, 0, HOUSE.x - 128, HOUSE.y + 30);
    g.aimAngle = -0.055; g.power = 448; g.spin = 0.65;
    g.message = 'Your throw. Aim around GOLD\'s lane — or polish a slicker one.';
    g.camera = { cx: 712, cy: 372, scale: 1.07 };
  } else if (n === 3) { // mid-slide: sweeping digs the groove live
    g.end = 2; g.score = [1, 2]; g.hammer = 0; g.thrown = [4, 4]; g.phase = 'sliding';
    trench(g, 0, [[300, 430], [420, 424], [540, 416], [650, 408]], 2);
    trench(g, 1, [[500, 286], [650, 300], [790, 318], [900, 332]], 1);
    stone(g, 1, HOUSE.x - 44, HOUSE.y + 20); stone(g, 0, HOUSE.x + 74, HOUSE.y - 58);
    stone(g, 1, 880, 470);
    g.moving = stone(g, 0, 672, 406, 0.8); g.moving.vx = 210; g.moving.vy = -14;
    g.sweeping = true;
    g.camera = { cx: 712, cy: 384, scale: 1.18 };
    g.message = 'Hold to sweep: the stone runs farther and the lane gets slicker.';
  } else if (n === 4) { // settlement
    g.end = 4; g.score = [5, 3]; g.hammer = 1; g.thrown = [6, 6]; g.phase = 'match-over';
    g.endScores = [[1, 0], [0, 2], [2, 0], [2, 1]];
    g.lastResult = { team: 0, points: 2 };
    trench(g, 0, [[480, 458], [640, 440], [800, 418], [930, 392]], 3);
    stone(g, 0, HOUSE.x - 14, HOUSE.y + 10); stone(g, 0, HOUSE.x + 52, HOUSE.y - 48);
    stone(g, 1, HOUSE.x - 88, HOUSE.y + 70);
    g.message = 'Match over. Press R to play again.';
  }
}
