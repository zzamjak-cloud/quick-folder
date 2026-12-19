import test from 'node:test';
import assert from 'node:assert/strict';

import { layoutTreemap } from '../utils/treemapLayout.ts';

test('트리맵은 값에 비례한 면적으로 영역을 빈틈없이 채운다', () => {
  const values = [60, 0, 25, 10, 5];
  const rects = layoutTreemap(values, 400, 200);

  // 값이 0인 항목은 빠진다
  assert.deepEqual(rects.map(r => r.index).sort(), [0, 2, 3, 4]);
  const totalArea = rects.reduce((sum, r) => sum + r.width * r.height, 0);
  assert.ok(Math.abs(totalArea - 400 * 200) < 1e-6);
  for (const r of rects) {
    assert.ok(Math.abs(r.width * r.height - (values[r.index] / 100) * 400 * 200) < 1e-6);
    assert.ok(r.x >= -1e-9 && r.y >= -1e-9);
    assert.ok(r.x + r.width <= 400 + 1e-6 && r.y + r.height <= 200 + 1e-6);
  }
});

test('트리맵은 그릴 것이 없으면 빈 배열을 돌려준다', () => {
  assert.deepEqual(layoutTreemap([], 100, 100), []);
  assert.deepEqual(layoutTreemap([0, 0], 100, 100), []);
  assert.deepEqual(layoutTreemap([1], 0, 100), []);
});
