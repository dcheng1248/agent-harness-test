# Planning rules

- `GameState` is this repo's shared state, and the content schemas are its schemas. Rate risk on them as the risk rules say for shared state and schemas.
- Saved games: there are none yet, so no change can break one. Once saving ships, any `GameState` change without a migration is high risk.
- Player-facing wording, balance values and element IDs are exact values: they go in `tasks.md` and the code, never in docs. Docs name where they live, such as `BALANCE.upkeep`.
