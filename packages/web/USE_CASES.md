# web use cases

Status is `planned` or `implemented`. An `implemented` use case must be referenced by a test; once split, each sub-case must be. Structure is in `ARCHITECTURE.md`. Layout values are in `src/style.css`, element IDs in the render code, and text in `content`.

These hold for every screen below:
- A screen transition called on the wrong screen, with bad input, or with an action `core` rejects, leaves the screen unchanged.
- Screens opened from 宣政殿 use no action point, keep showing 朝 in the header, and go "back" to 宣政殿 with their department open.
- Images fill the viewport width, are never upscaled past their native width, keep their aspect ratio and are never cropped. Buttons placed on an image scale with it and keep a comfortable tap target.

| ID | Use case | Status |
|---|---|---|
| UC-WEB-001 | 顯示標題畫面 | implemented |
| UC-WEB-002 | 開始遊戲：登基後進入年號畫面 | implemented |
| UC-WEB-003 | 年號畫面 | implemented |
| UC-WEB-004 | 宮殿地圖、宮殿、行動結果與半季總結畫面 | implemented |
| UC-WEB-005 | 駕崩結局與再開新局 | implemented |
| UC-WEB-006 | 輿圖畫面：天下格狀地圖，點選地域查看 | implemented |
| UC-WEB-007 | 宣政殿：早朝時的內閣與六部選項 | implemented |
| UC-WEB-008 | 官員任命畫面 | implemented |
| UC-WEB-009 | 舉薦人選畫面 | implemented |
| UC-WEB-010 | 開科取士畫面 | implemented |
| UC-WEB-011 | 徵召工匠畫面 | implemented |
| UC-WEB-012 | 遣散工匠畫面 | implemented |
| UC-WEB-013 | 營建工程畫面 | implemented |
| UC-WEB-014 | 調整賦稅畫面 | implemented |
| UC-WEB-015 | 額外徵稅畫面 | implemented |
| UC-WEB-016 | 收支表畫面 | implemented |
| UC-WEB-017 | 祭祀畫面 | implemented |
| UC-WEB-018 | 徵召士兵畫面 | implemented |
| UC-WEB-019 | 解甲歸田畫面 | implemented |
| UC-WEB-020 | 操練軍隊畫面 | implemented |
| UC-WEB-021 | 組建軍團畫面 | implemented |
| UC-WEB-022 | 調兵遣將畫面 | implemented |
| UC-WEB-023 | 後宮畫面 | implemented |
| UC-WEB-024 | 妃嬪畫面：畫像、閒談、侍寢、賞賜與晉退位分 | planned |

## UC-WEB-001 Title screen
The palace image, with the game title written on a decorative scroll over its top centre. There is no animation.

## UC-WEB-002 Starting a game
- **UC-WEB-002a Start button:** The start button sits on the stone path at the bottom centre of the title image.
- **UC-WEB-002b New game:** Clicking it starts a game with a random seed and shows the 年號 screen with seeded suggestions.

## UC-WEB-003 年號 screen
- **UC-WEB-003a Layout:** A heading, a prompt, three suggested 年號, a text input and a confirm button.
- **UC-WEB-003b Choosing:** Clicking a suggestion, or confirming a valid typed 年號 (trimmed), starts the game with content's regions, official names, buildings and 名妃.
- **UC-WEB-003c Invalid 年號:** The screen shows an error alert and keeps the typed text, HTML-escaped.

## UC-WEB-004 Game screens
- **UC-WEB-004a Header:** Every game screen shows the date, the action point, the emperor's age, the four emperor stats and 國庫.
- **UC-WEB-004b Header placement:** On screens built on an image, the header is a dark banner over the image's top edge. Elsewhere it is a bar above the content.
- **UC-WEB-004c Palace map:** The illustrated palace map, with one button per palace on that palace's spot in the image, plus the 後宮 button (UC-WEB-023a). The map has nothing below the image.
- **UC-WEB-004d Closed palace:** A palace that can't be entered now keeps its place as a dimmed, disabled button.
- **UC-WEB-004e Palace:** Each palace shows its own background and a panel with its name, description, one button per action, and a button back to the map. On a narrow screen the panel moves below the image.
- **UC-WEB-004f No actions:** A palace with no actions shows a "nothing to do here" line instead of the list.
- **UC-WEB-004g Action result:** The action's name, its changes, and a button back to the map.
- **UC-WEB-004h Turn summary:** After the last action of a half-season: the half-season that ended, the last action's changes, the totals including aging, tax and upkeep, one line per region that changed, and a button into the next half-season.
- **UC-WEB-004i Wages line:** The summary shows 工匠 wages, pool soldier wages and 軍團 wages side by side (`formatWages`), each only when above 0, and the line only when something was paid.
- **UC-WEB-004j Training line:** The summary shows the training change only when a drill ran in that half-season.
- **UC-WEB-004k Completed buildings:** The summary names the buildings completed that half-season, only when there are any.

## UC-WEB-005 Ending
- **UC-WEB-005a Ending screen:** The 年號, the reign length, the age at death, and a button back to the title. There is no verdict or 諡號 yet.
- **UC-WEB-005b When:** As soon as the emperor dies, after an action or from aging, instead of the result or summary.
- **UC-WEB-005c Restart:** The button returns to the title screen.

## UC-WEB-006 輿圖
- **UC-WEB-006a Opening:** Only from 崇文館, through a 輿圖 button set apart from the actions. Opening, selecting and closing use no action point and change no game state.
- **UC-WEB-006b Map:** A grid of same-size square cells, each region a button in its cell with its name centred, in its owner's colour (UC-CONTENT-005). The capital is marked 京師. Empty cells are plain and hidden from screen readers.
- **UC-WEB-006f 軍團 badges:** Each 軍團 is a compact badge (`uiText.legionBadge`) along the top edge of its cell, clear of the name, side by side when several share a cell. A returning one is styled apart. On 輿圖 badges are plain marks.
- **UC-WEB-006g Badge names:** A badge's accessible name and tooltip are the 軍團's display name (`formatLegionName`), plus the returning tag when returning.
- **UC-WEB-006h Region 軍團:** A selected region's panel also lists the display names of the 軍團 in it, each tagged when returning.
- **UC-WEB-006c Selecting:** Clicking a region opens a panel with its name, owner, 民心, 人口 and 富庶. With nothing selected, a hint says to click a region.
- **UC-WEB-006d Legend:** One swatch and name per nation, in nation-list order.
- **UC-WEB-006e Closing:** The panel's close button clears the selection. The back button returns to 崇文館 and drops it.

## UC-WEB-007 宣政殿
- **UC-WEB-007a Court:** Entered from the palace map only at 朝. It shows its image and the header banner, but no palace panel.
- **UC-WEB-007b Departments:** A row over the image: 內閣 and the six 部 in registry order, then 退, set apart.
- **UC-WEB-007c Options list:** Clicking a department opens its options above it, inside the image, with a caret pointing at it. Clicking another switches; clicking it again closes.
- **UC-WEB-007d Leaving:** 退 returns to the map at 午, or 夕 after 祭祀, and closes the list.
- **UC-WEB-007e Open options:** Options in `OPEN_COURT_OPTIONS` open their screens. All others are disabled with a "not yet open" tag.
- **UC-WEB-007f Used options:** 舉薦人選, 徵召工匠, 額外徵稅 and 徵召士兵 are disabled with an "already used" tag once used this 早朝.
- **UC-WEB-007g Nothing to act on:** 徵召工匠 and 徵召士兵 with no one to recruit, 遣散工匠 with no idle 工匠, and 解甲歸田 with no soldiers are disabled with a tag saying why.
- **UC-WEB-007l 兵部 options:** In order: 徵召士兵, 解甲歸田, 操練軍隊, 組建軍團 and 調兵遣將.
- **UC-WEB-007m 組建軍團 unavailable:** When `canFormLegion` is false it is disabled with the first reason that applies: a 軍團 stationed in 京師, too few soldiers (the "no soldiers" tag), or no one 賦閑.
- **UC-WEB-007h 開科取士:** Disabled with an "already held" tag after this year's exam, and in other years with a tag giving the years until the next exam.
- **UC-WEB-007i 祭祀:** Disabled with an "already held this year" tag until the next 春上. The other options still work after it.
- **UC-WEB-007j Always open:** 調整賦稅, 收支表, 營建工程, 操練軍隊 and 調兵遣將 are always enabled during 早朝.
- **UC-WEB-007k UI state only:** Which department is open is screen state only. Opening and closing it keeps the same game state.

## UC-WEB-008 官員任命
- **UC-WEB-008a Post list:** Every post, grouped under 中樞, 六部 and 地方, with its full name, its holder and the holder's four stats. A vacant post is marked.
- **UC-WEB-008b Choosing:** Clicking a post lists every 賦閑 official (`isIdleOfficial`, so not a 將軍) with stats and an appoint button, or a "none" line.
- **UC-WEB-008c Sorting:** Each stat header sorts the 賦閑 list, highest first, ties in court order. The sort stays until the player leaves the screen.
- **UC-WEB-008d Appointing:** The official takes the post, the list shows the new holder, and the previous holder becomes 賦閑.
- **UC-WEB-008e Back:** One button returns to the post list, another to 宣政殿.

## UC-WEB-009 舉薦人選
- **UC-WEB-009a Opening:** Opening the screen draws this 早朝's candidate.
- **UC-WEB-009b Candidate:** The candidate's name and four stats. A 名臣 also has a 名臣 mark.
- **UC-WEB-009c Deciding:** Accept or decline, then back to 宣政殿. An accepted candidate is 賦閑 in 官員任命. There is no way to leave without deciding.
- **UC-WEB-009d No candidate:** Without a candidate from this half-season, only a back button is shown.
- **UC-WEB-009e Once per 早朝:** After use, the option is disabled with an "already recommended" tag.

## UC-WEB-010 開科取士
- **UC-WEB-010a Opening:** Opening the screen holds the exam and draws the candidates.
- **UC-WEB-010b Checklist:** A ticked count, and one row per candidate with a checkbox, name, four stats, and the 名臣 mark for a 名臣.
- **UC-WEB-010c Ticking:** Clicking a checkbox ticks or unticks the candidate.
- **UC-WEB-010d Sorting:** Each stat header sorts the list, highest first, ties in candidate order. Ticks are kept.
- **UC-WEB-010e Confirming:** The ticked candidates, possibly none, become 賦閑, and the player returns to 宣政殿. There is no way to leave without confirming.
- **UC-WEB-010f No candidates:** Without candidates from this half-season, only a back button is shown.

## UC-WEB-011 徵召工匠
- **UC-WEB-011a Screen:** The total 工匠, the free population, and this 徵召's maximum.
- **UC-WEB-011b Picker:** A number picker in steps of `BALANCE.works.step`, from one step to the maximum, with minus, plus and maximum buttons.
- **UC-WEB-011c Confirming:** Recruits the chosen number and returns to 宣政殿.
- **UC-WEB-011d Back:** Returns to 宣政殿 without recruiting.

## UC-WEB-012 遣散工匠
- **UC-WEB-012a Screen:** The total and idle 工匠, and the same picker up to the idle count, whose maximum button releases all idle 工匠.
- **UC-WEB-012b Releasing:** Confirm releases the chosen 工匠 at no cost and returns to 宣政殿. Back returns without releasing.

## UC-WEB-013 營建工程
- **UC-WEB-013a Table:** The total and idle 工匠, then one row per building: name, description, required 工匠·半季, status and 工匠.
- **UC-WEB-013b Status:** 未動工; 營建中 with progress and the half-seasons left, or a paused mark; or 已落成.
- **UC-WEB-013c Assigning:** Plus and minus change a building's 工匠 by one step. Plus is disabled with no idle 工匠, minus at 0, and a completed building has neither.

## UC-WEB-014 調整賦稅
- **UC-WEB-014a Screen:** A hint that tax affects 民心, and a five-notch slider at the current tax level, with the level names under it.
- **UC-WEB-014b Preview:** While dragging, the level's name and the expected total tax at the next collection, without changing the game.
- **UC-WEB-014c Saving:** Releasing the slider saves the level. There is no confirm button.
- **UC-WEB-014d Back:** Returns to 宣政殿.

## UC-WEB-015 額外徵稅
- **UC-WEB-015a Screen:** A hint giving the amount the levy brings in and warning that 民心 will fall sharply.
- **UC-WEB-015b Levying:** 徵收 levies, then shows the amount gained and a single back button.
- **UC-WEB-015c Back:** 返回 returns to 宣政殿 without levying.

## UC-WEB-016 收支表
- **UC-WEB-016a Sheet:** Read-only: 國庫, the tax level, each player region's expected tax and the total, the court upkeep per half a year, and the next collection.
- **UC-WEB-016b Back:** Returns to 宣政殿.

## UC-WEB-017 祭祀
- **UC-WEB-017a Screen:** A hint that 祭祀 costs 國庫, uses up 午, and may lower the risk of disasters this year. No numbers are shown.
- **UC-WEB-017b Holding:** 舉行 holds it and returns to 宣政殿, still at 朝.
- **UC-WEB-017c Back:** 返回 returns to 宣政殿 without holding it.

## UC-WEB-018 徵召士兵
- **UC-WEB-018a Screen:** The soldier count, the free population, this 徵召's maximum, and a hint that recruits lower training.
- **UC-WEB-018b Conscripting:** The same picker as 徵召工匠, in steps of `BALANCE.army.step`. Confirm conscripts and returns to 宣政殿; back returns without conscripting.

## UC-WEB-019 解甲歸田
- **UC-WEB-019a Screen:** The soldier count, and the picker up to it, whose maximum button releases all soldiers.
- **UC-WEB-019b Releasing:** Confirm sends the soldiers home at no cost and returns to 宣政殿; back returns without releasing.

## UC-WEB-020 操練軍隊
- **UC-WEB-020a No drill:** The soldier count, training, and a hint giving the cost, paid up front, and the drill's length. Confirm starts the drill and stays on the screen.
- **UC-WEB-020b Drilling:** Instead of the hint, the half-seasons left, with confirm disabled.

## UC-WEB-021 組建軍團
- **UC-WEB-021a Screen:** The pool's soldiers and training (which the 軍團 keeps), and this 軍團's maximum size (`maxLegionSoldiers`).
- **UC-WEB-021b 將軍:** Every 賦閑 official in court order, with four stats and a choose button. The chosen one is marked; none is chosen at first.
- **UC-WEB-021c 兵員:** The same picker as 徵召士兵, in steps of `BALANCE.army.step` up to the maximum, starting at one step.
- **UC-WEB-021d Suggested names:** Buttons with names from `drawLegionNameSuggestions` (its `count` default), drawn on opening and kept. Clicking one fills the input and doesn't form yet.
- **UC-WEB-021e Typed name:** A labelled two-character input with 軍 after it. Typed text is escaped and survives redraws (`typeLegionName`, without a redraw).
- **UC-WEB-021f Forming:** Confirm, enabled once a 將軍 is chosen, trims the name and calls `formLegion`, then returns to 宣政殿 with 兵部 open. Enter in the input confirms too.
- **UC-WEB-021g Name rejected:** An invalid or taken name keeps every choice and the text, and shows an alert naming the problem.
- **UC-WEB-021h Back:** Back returns to 宣政殿 without forming.

## UC-WEB-022 調兵遣將
- **UC-WEB-022a Screen:** The 輿圖 world map and legend, with plain region cells, and a back button. Under the map, a "none" line with no 軍團, otherwise a hint to click a badge.
- **UC-WEB-022b Badges:** Badges as on 輿圖 (UC-WEB-006f), but each is a button with a hit area larger than the badge.
- **UC-WEB-022c Popup:** Clicking a badge marks it and opens a modal popup with the display name (tagged when returning), 將軍, soldiers, training, region and status. Returning shows the half-seasons left in Chinese numerals.
- **UC-WEB-022d Closing:** The popup's close button clears the selection.
- **UC-WEB-022e Moving:** A stationed 軍團 that hasn't moved this half-season gets one move button per region in `legionMoves`, naming it. Moving keeps the popup open, saying it has moved, with no move buttons.
- **UC-WEB-022f Nowhere to go:** A stationed 軍團 with no moves, which hasn't moved, shows a line saying so.
- **UC-WEB-022g 招回:** A stationed 軍團's popup has 招回, disabled with a "no route" tag when `canRecall` is false.
- **UC-WEB-022h Recall in 京師:** In 京師 the popup warns that 招回 disbands it at once. Doing so removes its badge and closes the popup.
- **UC-WEB-022i Recall elsewhere:** The badge becomes a returning badge and the popup shows the returning status, with no orders.

## UC-WEB-023 後宮
- **UC-WEB-023a Button:** The palace map has a 後宮 button on the image between 養心殿 and 御花園. It is not a palace: it has no background image, no actions and no "closed" state.
- **UC-WEB-023b Opening:** The button opens the 後宮 screen at any action point. Opening and leaving use no action point and change no game state. It can't be opened once the emperor has died.
- **UC-WEB-023c Consort list:** The screen shows a heading and one button per consort, labelled with `formatConsortTitle`, highest 位分 first (`consortsByRank`).
- **UC-WEB-023d Consort buttons:** Every consort button is enabled and opens her screen (UC-WEB-024).
- **UC-WEB-023e Back:** 返回 returns to the palace map.

## UC-WEB-024 妃嬪
- **UC-WEB-024a Opening:** Clicking a consort on the 後宮 screen opens her screen. Opening and leaving use no action point and change no game state.
- **UC-WEB-024b Layout:** The header, then her portrait on the left and, on the right, her title (`formatConsortTitle`), age and 寵愛. On a narrow screen the portrait sits above.
- **UC-WEB-024c Portrait:** Her portrait when her 名妃 entry names one `web` has, otherwise the shared placeholder with alt text from `content`.
- **UC-WEB-024d 閒談 and 侍寢:** Each button spends the action point and shows the action result with the interaction's name, her title and her 寵愛 change. After the last action point it shows the turn summary instead, or the ending.
- **UC-WEB-024e After a visit:** The result's 繼續 goes to the palace map, at the next action point.
- **UC-WEB-024f 賞賜:** The button names the cost in 國庫. Clicking it stays on her screen, with her new 寵愛, the new 國庫 in the header and a line giving the 寵愛 change.
- **UC-WEB-024g 賞賜 unavailable:** Disabled with an "already bestowed" tag once used for her this half-season, or a "國庫 short" tag when 國庫 can't pay.
- **UC-WEB-024h 位分 list:** One button per 位分, highest first, her current one marked. Each 位分 `canSetConsortRank` refuses is disabled.
- **UC-WEB-024i 位分 used:** Once her 位分 was changed this half-season, a line says so and every 位分 button is disabled.
- **UC-WEB-024j Changing 位分:** Clicking an enabled 位分 sets it and stays on her screen, with her new title.
- **UC-WEB-024k Back:** 返回 returns to the 後宮 screen, which lists her under her new 位分.

## Screen flow
```mermaid
stateDiagram-v2
  [*] --> title
  title --> era: 登基
  era --> era: invalid 年號
  era --> play: suggestion or valid 年號
  play --> play: enter palace, 返回
  play --> play: enter 宣政殿, at 朝 only
  play --> play: 退 from 宣政殿, clock moves to 午
  play --> play: open, switch or close a department, in 宣政殿
  play --> appoint: 官員任命, in 宣政殿
  appoint --> appoint: select post, sort, appoint, back to posts
  appoint --> play: back to 宣政殿
  play --> recommend: 舉薦人選, in 宣政殿, once per 早朝
  recommend --> play: accept or decline, back to 宣政殿
  play --> exam: 開科取士, in 宣政殿, once per exam year
  exam --> exam: tick, untick, sort
  exam --> play: confirm, back to 宣政殿
  play --> recruit: 徵召工匠, in 宣政殿, once per 早朝
  recruit --> recruit: minus, plus, maximum
  recruit --> play: confirm or back, to 宣政殿
  play --> release: 遣散工匠, in 宣政殿, with idle 工匠
  release --> release: minus, plus, all idle
  release --> play: confirm or back, to 宣政殿
  play --> build: 營建工程, in 宣政殿
  build --> build: raise or lower an assignment
  build --> play: back to 宣政殿
  play --> taxes: 調整賦稅, in 宣政殿
  taxes --> taxes: drag, release saves the level
  taxes --> play: back to 宣政殿
  play --> levy: 額外徵稅, in 宣政殿, once per 早朝
  levy --> levy: 徵收, shows the amount gained
  levy --> play: 返回, or back after levying, to 宣政殿
  play --> budget: 收支表, in 宣政殿
  budget --> play: back to 宣政殿
  play --> sacrifice: 祭祀, in 宣政殿, once per reign year
  sacrifice --> play: 舉行 or 返回, to 宣政殿
  play --> conscript: 徵召士兵, in 宣政殿, once per 早朝
  conscript --> conscript: minus, plus, maximum
  conscript --> play: confirm or back, to 宣政殿
  play --> discharge: 解甲歸田, in 宣政殿, with soldiers
  discharge --> discharge: minus, plus, all soldiers
  discharge --> play: confirm or back, to 宣政殿
  play --> drill: 操練軍隊, in 宣政殿
  drill --> drill: confirm starts the drill, when none is running
  drill --> play: back to 宣政殿
  play --> legion: 組建軍團, in 宣政殿, while 京師 is clear
  legion --> legion: choose 將軍, minus, plus, maximum, pick or type a name, rejected name
  legion --> play: confirm or back, to 宣政殿
  play --> deploy: 調兵遣將, in 宣政殿
  deploy --> deploy: select or close a 軍團, move, 招回
  deploy --> play: back to 宣政殿
  play --> atlas: 輿圖, in 崇文館
  atlas --> play: back to 崇文館
  play --> harem: 後宮, on the map
  harem --> play: 返回, to the map
  harem --> consort: click a consort
  consort --> consort: 賞賜, change 位分
  consort --> harem: 返回
  consort --> result: 閒談 or 侍寢, not the last action of the turn
  consort --> summary: 閒談 or 侍寢, last action of the turn
  consort --> ending: 閒談 or 侍寢, then death from aging
  play --> result: not the last action of the turn
  play --> summary: last action of the turn
  result --> play: 繼續
  summary --> play: 進入下一半季
  play --> ending: 健康 reaches 0
  ending --> title: 再開新局
```
