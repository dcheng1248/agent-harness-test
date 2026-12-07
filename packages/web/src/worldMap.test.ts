import { describe, expect, it } from 'vitest';
import { gameText, uiText } from '@emperor/content';
import { createInitialState, type GameState, type Legion } from '@emperor/core';
import { renderWorldMap } from './worldMap';

const legion = (over: Partial<Legion>): Legion => ({
  id: 'legion-1',
  name: '征西',
  general: 'x',
  soldiers: 10000,
  training: 50,
  region: 'guanzhong',
  movedTurn: null,
  route: null,
  ...over,
});
const withLegions = (legions: Legion[]): GameState => {
  const s = createInitialState(7, '承平', gameText.regions, gameText.officialNames, gameText.buildings);
  return { ...s, army: { ...s.army, legions } };
};

describe('renderWorldMap', () => {
  it('UC-WEB-006f UC-WEB-006g atlas mode marks stationed and returning 軍團 with badges inside their region buttons', () => {
    const state = withLegions([
      legion({}),
      legion({ id: 'legion-2', name: '平南', region: 'zhongyuan', route: ['guanzhong'] }),
    ]);
    const html = renderWorldMap(state, uiText, gameText, { kind: 'atlas' });
    const cell = (id: string): string => html.match(new RegExp(`<button[^>]*data-region="${id}".*?</button>`))?.[0] ?? '';
    expect(cell('guanzhong')).toContain(
      `<span class="legion-badge" data-legion="legion-1" role="img" aria-label="征西軍" title="征西軍">${uiText.legionBadge}</span>`,
    );
    expect(cell('zhongyuan')).toContain(
      `<span class="legion-badge returning" data-legion="legion-2" role="img" aria-label="平南軍（回師）" title="平南軍（回師）">${uiText.legionBadge}</span>`,
    );
    expect(html).not.toContain('<button type="button" class="legion-badge');
    expect(html).toContain('id="atlas-map"');
    expect(html).toContain('id="map-legend"');
  });

  it('UC-WEB-022b deploy mode renders badge buttons in plain cells, with no orders on the map', () => {
    const state = withLegions([legion({})]);
    const html = renderWorldMap(state, uiText, gameText, { kind: 'deploy', legion: 'legion-1' });
    expect(html).toContain('id="deploy-map"');
    expect(html).toMatch(/<button[^>]*class="legion-badge selected"[^>]*data-legion="legion-1"[^>]*aria-pressed="true"[^>]*aria-label="征西軍"/);
    expect(html).not.toContain('data-move-to');
    expect(html).toContain('class="map-cell" data-cell="zhongyuan"');
    expect(html).not.toContain('data-region=');
    expect(html).not.toContain('id="atlas-map"');
  });
});
