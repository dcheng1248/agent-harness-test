# Planning rules

- `GameState` is this repo's shared state, and the content schemas are its schemas. Rate risk on them as the risk rules say for shared state and schemas.
- Saved games: there are none yet, so no change can break one. Once saving ships, any `GameState` change without a migration is high risk.
- Player-facing wording, balance values and element IDs are exact values: they go in `tasks.md` and the code, never in docs. Docs name where they live, such as `BALANCE.upkeep`.

## Risk
- High: a change that significantly alters how an existing feature works for the player: an existing rule, formula or flow gives noticeably different results, or a feature is removed. Also anything the base risk rules rate high.
- Medium: a new feature or new behaviour: a new mechanic, screen, action, state field or rule. Behaviour players already see stays the same.
- Low: everything that adds no behaviour and changes none noticeably: bug fixes that restore what USE_CASES.md already describes, wording and text fixes, new events or content rows using the existing schema, small balance tweaks to existing values, styling, refactors with no behaviour change, tests and docs.
- If unsure between two levels, pick the higher one.
