// commentary.js — ringside call of the lane story: who polished, who fell
// in, and what it cost. Lines are picked from live match state.
import { TEAMS } from './config.js';

export function captureLine(team, trenchTeam) {
  if (team === trenchTeam)
    return `${TEAMS[team].name} rides its own glass lane — slick and true!`;
  return `${TEAMS[team].name}'s stone touches ${TEAMS[trenchTeam].name}'s lane — caught 18° wide!`;
}
export function settleLine(result, score, phase) {
  if (phase === 'match-over')
    return score[0] === score[1] ? 'Match drawn — the ice keeps its secrets.'
      : `${score[0] > score[1] ? 'RED' : 'GOLD'} wins the match. Press R.`;
  if (result.team < 0) return 'Blank end. Click or press N — hammer stays.';
  return `${TEAMS[result.team].name} scores ${result.points}. Click or press N — fresh ice, lanes re-pebbled.`;
}
export function throwLine(team, kind) {
  return team === 0 ? 'Stone away — hold mouse/Space to sweep and polish!'
    : `GOLD plays a ${kind}. Watch for the lane.`;
}
