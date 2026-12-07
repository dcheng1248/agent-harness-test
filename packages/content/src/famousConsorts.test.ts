import { describe, expect, it } from 'vitest';
import { gameText } from './index';
import { famousConsorts } from './famousConsorts';

describe('famousConsorts', () => {
  it('UC-CONTENT-006a about thirty entries with unique kebab-case IDs and unique 2-4 Han names', () => {
    expect(gameText.famousConsorts).toBe(famousConsorts);
    expect(famousConsorts.length).toBeGreaterThanOrEqual(25);
    expect(famousConsorts.length).toBeLessThanOrEqual(35);
    expect(new Set(famousConsorts.map((c) => c.id)).size).toBe(famousConsorts.length);
    expect(new Set(famousConsorts.map((c) => c.name)).size).toBe(famousConsorts.length);
    for (const c of famousConsorts) {
      expect(c.id).toMatch(/^[a-z]+(-[a-z]+)*$/);
      expect(c.name).toMatch(/^\p{Script=Han}{2,4}$/u);
    }
  });
  it('UC-CONTENT-006b no name contains a title', () => {
    const titles = ['皇后', '后', '妃', '嬪', '婕妤', '才人', '美人', '寶林', '秀女', '貴人', '夫人', '昭儀', '太后'];
    for (const c of famousConsorts) for (const t of titles) expect(c.name).not.toContain(t);
  });
});
