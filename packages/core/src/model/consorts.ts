export const CONSORT_RANK_IDS = [
  "huanghou",
  "fei",
  "pin",
  "jieyu",
  "cairen",
  "meiren",
  "baolin",
  "xiunv",
] as const;

export type ConsortRankId = (typeof CONSORT_RANK_IDS)[number];

export const EMPRESS_RANK: ConsortRankId = "huanghou";

/** A 名妃 from content: who she is, before she joins the 後宮. */
export interface ConsortData {
  id: string;
  name: string;
}

export interface Consort {
  id: string;
  name: string;
  /** Age in 元年; see `consortAge`. */
  baseAge: number;
  rank: ConsortRankId;
  favor: number;
}
