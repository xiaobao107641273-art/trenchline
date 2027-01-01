// ends.js — match flow: 4 ends, 6 stones a team, hammer to the team
// that did not score (blank end keeps the hammer), last stone decides.
import { ENDS, STONES_PER_TEAM } from './config.js';
import { scoreEnd } from './scoring.js';

export class Match {
  constructor() { this.reset(); }
  reset() {
    this.end = 1; this.score = [0, 0]; this.endScores = [];
    this.hammer = 0; this.thrown = [0, 0]; this.turn = 1; // non-hammer throws first
    this.phase = 'aim'; this.message = 'RED has hammer. Draw one in — and polish your lane.';
    this.lastResult = null;
  }
  get stonesLeft() { return STONES_PER_TEAM - this.thrown[this.turn]; }
  get endDone() { return this.thrown[0] >= STONES_PER_TEAM && this.thrown[1] >= STONES_PER_TEAM; }
  nextTurn() {
    this.turn = 1 - this.turn;
    if (this.thrown[this.turn] >= STONES_PER_TEAM) this.turn = 1 - this.turn;
  }
  finishEnd(stones) {
    const r = scoreEnd(stones);
    this.lastResult = r;
    this.endScores.push(r.team >= 0 ? [r.team === 0 ? r.points : 0, r.team === 1 ? r.points : 0] : [0, 0]);
    if (r.team >= 0) { this.score[r.team] += r.points; this.hammer = 1 - r.team; }
    this.phase = this.end >= ENDS ? 'match-over' : 'end-over';
    return r;
  }
  nextEnd() {
    this.end++; this.thrown = [0, 0]; this.turn = 1 - this.hammer; this.phase = 'aim';
    this.message = `${this.hammer === 0 ? 'RED' : 'GOLD'} has hammer in end ${this.end}. Fresh ice — lanes re-pebbled.`;
  }
}
