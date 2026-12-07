import type { GameText, UiText } from '@emperor/content';
import { formatLegionName } from '@emperor/content';
import type { GameState, Legion } from '@emperor/core';
import { escapeHtml } from './html';

export type WorldMapMode =
  | { kind: 'atlas'; region?: string }
  | { kind: 'deploy'; legion?: string };

/** A 軍團's display name, with the returning tag while it marches home. */
export function legionLabel(legion: Legion, text: UiText): string {
  return `${formatLegionName(legion.name)}${legion.route === null ? '' : `（${text.returningTag}）`}`;
}

/** A compact badge in a corner of the 軍團's cell. Its full name is its accessible name and tooltip. */
function badge(legion: Legion, text: UiText, mode: WorldMapMode): string {
  const returning = legion.route !== null;
  const label = escapeHtml(legionLabel(legion, text));
  const id = escapeHtml(legion.id);
  if (mode.kind === 'atlas') {
    return `<span class="legion-badge${returning ? ' returning' : ''}" data-legion="${id}" role="img" aria-label="${label}" title="${label}">${text.legionBadge}</span>`;
  }
  const selected = legion.id === mode.legion;
  return `<button type="button" class="legion-badge${returning ? ' returning' : ''}${selected ? ' selected' : ''}" data-legion="${id}" aria-pressed="${selected}" aria-label="${label}" title="${label}">${text.legionBadge}</button>`;
}

/** The 輿圖 grid, the 軍團 badges and the legend, for 輿圖 and 調兵遣將. `between` goes under the grid, above the legend. */
export function renderWorldMap(state: GameState, text: UiText, game: GameText, mode: WorldMapMode, between = ''): string {
  const nationOf = (id: string) => game.nations.find((n) => n.id === id);
  const drawn = state.regions.flatMap((r) => {
    const entry = game.regions.find((g) => g.id === r.id);
    return entry ? [{ state: r, entry }] : [];
  });
  const cols = Math.max(0, ...drawn.map((d) => d.entry.cell.x + 1));
  const rows = Math.max(0, ...drawn.map((d) => d.entry.cell.y + 1));
  const cells: string[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const place = `grid-column:${x + 1};grid-row:${y + 1}`;
      const found = drawn.find((d) => d.entry.cell.x === x && d.entry.cell.y === y);
      if (!found) {
        cells.push(`<div class="map-cell map-empty" aria-hidden="true" style="${place}"></div>`);
        continue;
      }
      const id = escapeHtml(found.state.id);
      const color = nationOf(found.state.owner)?.color;
      const background = color === undefined ? '' : `;background:${escapeHtml(color)}`;
      const mark = found.entry.capital ? `<span class="capital-mark">${text.capitalMark}</span>` : '';
      const badges = state.army.legions
        .filter((legion) => legion.region === found.state.id)
        .map((legion) => badge(legion, text, mode))
        .join('');
      const name = escapeHtml(found.entry.name);
      const body = `<span class="cell-name">${name}</span>${mark}${badges === '' ? '' : `<span class="cell-legions">${badges}</span>`}`;
      if (mode.kind === 'atlas') {
        const selected = found.state.id === mode.region;
        cells.push(
          `<button type="button" class="map-cell${selected ? ' selected' : ''}" data-region="${id}" aria-pressed="${selected}" style="${place}${background}">${body}</button>`,
        );
      } else {
        cells.push(`<div class="map-cell" data-cell="${id}" style="${place}${background}">${body}</div>`);
      }
    }
  }
  const container =
    mode.kind === 'atlas'
      ? `<div id="atlas-map" role="group" aria-label="${text.atlasMapLabel}" style="--cols:${cols}">${cells.join('')}</div>`
      : `<div id="deploy-map" role="group" aria-label="${text.deployMapLabel}" style="--cols:${cols}">${cells.join('')}</div>`;
  const legend = game.nations
    .map((n) => `<li data-nation="${escapeHtml(n.id)}"><span class="legend-swatch" style="background:${escapeHtml(n.color)}"></span>${escapeHtml(n.name)}</li>`)
    .join('');
  return `${container}${between}<section id="map-legend"><h3>${text.legendHeading}</h3><ul>${legend}</ul></section>`;
}
