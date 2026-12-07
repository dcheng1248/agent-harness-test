import { nextRandom } from "../rng";
import { BALANCE } from "../model/balance";
import { CONSORT_RANK_IDS, EMPRESS_RANK } from "../model/consorts";
import type { Consort, ConsortData, ConsortRankId } from "../model/consorts";
import type { GameState } from "../model/state";

/** Draws a 名妃 not yet in the 後宮, with her starting age; null when none is left, or for a second 皇后. */
export function drawFamousConsort(
  rngState: number,
  famous: readonly ConsortData[],
  consorts: readonly Consort[],
  rank: ConsortRankId,
): { consort: Consort; rngState: number } | null {
  if (rank === EMPRESS_RANK && consorts.some((c) => c.rank === EMPRESS_RANK)) return null;
  const available = famous.filter((f) => !consorts.some((c) => c.id === f.id));
  if (available.length === 0) return null;
  const pick = nextRandom(rngState);
  const chosen = available[Math.floor(pick.value * available.length)]!;
  const age = nextRandom(pick.rngState);
  const { ageSpread, startingFavor } = BALANCE.consorts;
  return {
    consort: {
      id: chosen.id,
      name: chosen.name,
      baseAge: BALANCE.ascensionAge - ageSpread + Math.floor(age.value * (2 * ageSpread + 1)),
      rank,
      favor: startingFavor,
    },
    rngState: age.rngState,
  };
}

export function consortAge(state: Pick<GameState, "turn">, consort: Consort): number {
  return consort.baseAge + Math.floor(state.turn / BALANCE.turnsPerYear);
}

/** Highest 位分 first, joining order within a 位分. */
export function consortsByRank(state: Pick<GameState, "consorts">): Consort[] {
  const order = (c: Consort) => CONSORT_RANK_IDS.indexOf(c.rank);
  return [...state.consorts].sort((a, b) => order(a) - order(b));
}
