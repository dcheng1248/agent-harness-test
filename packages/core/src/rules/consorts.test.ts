import { describe, expect, it } from "vitest";
import {
  BALANCE,
  CONSORT_RANK_IDS,
  EMPRESS_RANK,
  PLAYER_OWNER,
  STAT_REGISTRY,
  consortAge,
  consortsByRank,
  createInitialState,
  enterPalace,
  takeAction,
} from "../index";
import type { Consort, ConsortData, RegionData } from "../index";
import { TEST_NAMES } from "../testNames";
import { drawFamousConsort } from "./consorts";

const FIXTURE: RegionData[] = [
  { id: "a", owner: PLAYER_OWNER, cell: { x: 0, y: 0 }, start: { morale: 60, population: 1000000, prosperity: 50 } },
];
const FAMOUS: ConsortData[] = [
  { id: "f1", name: "甲" },
  { id: "f2", name: "乙" },
  { id: "f3", name: "丙" },
];

function consort(id: string, rank: Consort["rank"]): Consort {
  return { id, name: id, baseAge: 16, rank, favor: 50 };
}

describe("consorts", () => {
  it("UC-CORE-028b ranks run from 皇后 down, and a new game has exactly one 皇后", () => {
    expect([...CONSORT_RANK_IDS]).toEqual(["huanghou", "fei", "pin", "jieyu", "cairen", "meiren", "baolin", "xiunv"]);
    expect(EMPRESS_RANK).toBe(CONSORT_RANK_IDS[0]);
    for (let seed = 1; seed <= 50; seed += 1) {
      const s = createInitialState(seed, "承平", FIXTURE, TEST_NAMES, [], FAMOUS);
      expect(s.consorts.filter((c) => c.rank === EMPRESS_RANK)).toHaveLength(1);
    }
  });

  it("UC-CORE-028b a second 皇后 is never drawn", () => {
    expect(drawFamousConsort(1, FAMOUS, [consort("f1", EMPRESS_RANK)], EMPRESS_RANK)).toBeNull();
    expect(drawFamousConsort(1, FAMOUS, [consort("f1", "fei")], EMPRESS_RANK)).not.toBeNull();
  });

  it("UC-CORE-028d a 名妃 already in the 後宮 is never drawn again", () => {
    const taken = [consort("f1", "fei"), consort("f2", "fei")];
    for (let r = 1; r <= 20; r += 1) {
      expect(drawFamousConsort(r * 7919, FAMOUS, taken, "fei")?.consort.id).toBe("f3");
    }
    expect(drawFamousConsort(1, FAMOUS, [...taken, consort("f3", "fei")], "fei")).toBeNull();
    expect(drawFamousConsort(1, [], [], "fei")).toBeNull();
  });

  it("UC-CORE-028e 寵愛 starts at the balance value, within bounds, and a turn end leaves it alone", () => {
    const drawn = drawFamousConsort(5, FAMOUS, [], "fei")!.consort;
    const def = STAT_REGISTRY.find((s) => s.id === "favor")!;
    expect(drawn.favor).toBe(BALANCE.consorts.startingFavor);
    expect(drawn.favor).toBeGreaterThanOrEqual(def.min);
    expect(drawn.favor).toBeLessThanOrEqual(def.max);
    let state = createInitialState(3, "承平", FIXTURE, TEST_NAMES, [], FAMOUS);
    const before = state.consorts.map((c) => c.favor);
    const turn = state.turn;
    for (let i = 0; i < 20 && state.turn === turn; i += 1) {
      const out = takeAction(enterPalace({ ...state, location: "map" }, "yangxin"), "rest");
      if (!out.ok) break;
      state = out.state;
    }
    expect(state.turn).toBeGreaterThan(turn);
    expect(state.consorts.map((c) => c.favor)).toEqual(before);
  });

  it("UC-CORE-028f age is ascension age plus or minus the spread, and rises with the reign year", () => {
    const { ageSpread } = BALANCE.consorts;
    const ages = new Set<number>();
    for (let r = 1; r <= 200; r += 1) {
      const age = drawFamousConsort(r * 104729, FAMOUS, [], "fei")!.consort.baseAge;
      expect(Number.isInteger(age)).toBe(true);
      expect(age).toBeGreaterThanOrEqual(BALANCE.ascensionAge - ageSpread);
      expect(age).toBeLessThanOrEqual(BALANCE.ascensionAge + ageSpread);
      ages.add(age);
    }
    expect(ages.has(BALANCE.ascensionAge - ageSpread)).toBe(true);
    expect(ages.has(BALANCE.ascensionAge + ageSpread)).toBe(true);
    const c = consort("x", "fei");
    expect(consortAge({ turn: 7 }, c)).toBe(16);
    expect(consortAge({ turn: 8 }, c)).toBe(17);
  });

  it("UC-CORE-028g consortsByRank lists highest 位分 first, joining order within, without mutating", () => {
    const list = [consort("a", "meiren"), consort("b", "huanghou"), consort("c", "meiren"), consort("d", "fei")];
    expect(consortsByRank({ consorts: list }).map((c) => c.id)).toEqual(["b", "d", "a", "c"]);
    expect(list.map((c) => c.id)).toEqual(["a", "b", "c", "d"]);
  });
});
