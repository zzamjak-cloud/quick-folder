export interface TreemapRect {
  /** 입력 배열에서의 인덱스 */
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

// 한 줄에 놓인 셀 중 가장 찌그러진 가로세로비
function worstRatio(row: number[], side: number): number {
  const sum = row.reduce((a, b) => a + b, 0);
  const max = Math.max(...row);
  const min = Math.min(...row);
  return Math.max((side * side * max) / (sum * sum), (sum * sum) / (side * side * min));
}

/**
 * squarified treemap 배치. 값이 0 이하인 항목은 제외한다.
 * 큰 값부터 짧은 변을 따라 줄을 채워 셀이 정사각에 가깝게 나온다.
 */
export function layoutTreemap(values: number[], width: number, height: number): TreemapRect[] {
  const items = values
    .map((value, index) => ({ value, index }))
    .filter(item => item.value > 0)
    .sort((a, b) => b.value - a.value);
  const total = items.reduce((sum, item) => sum + item.value, 0);
  if (total <= 0 || width <= 0 || height <= 0) return [];

  const scale = (width * height) / total;
  const rects: TreemapRect[] = [];
  let x = 0;
  let y = 0;
  let w = width;
  let h = height;
  let start = 0;

  while (start < items.length) {
    const side = Math.min(w, h);
    let end = start + 1;
    let row = [items[start].value * scale];
    while (end < items.length) {
      const next = [...row, items[end].value * scale];
      if (worstRatio(next, side) > worstRatio(row, side)) break;
      row = next;
      end++;
    }

    const rowArea = row.reduce((a, b) => a + b, 0);
    const thickness = rowArea / side;
    let offset = 0;
    row.forEach((area, i) => {
      const length = area / thickness;
      rects.push(
        w >= h
          ? { index: items[start + i].index, x, y: y + offset, width: thickness, height: length }
          : { index: items[start + i].index, x: x + offset, y, width: length, height: thickness },
      );
      offset += length;
    });
    if (w >= h) {
      x += thickness;
      w -= thickness;
    } else {
      y += thickness;
      h -= thickness;
    }
    start = end;
  }
  return rects;
}
