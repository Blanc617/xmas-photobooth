import { describe, it, expect } from 'vitest';
import { getStripPlacements, canvasSize, STRIP_W, STRIP_H } from './layout';

const ratios = ['9:16', '4:5'] as const;
const layouts = ['1', '2', 'both'] as const;

function rotatedBounds(x: number, y: number, w: number, h: number, angleDeg: number) {
  const a = (angleDeg * Math.PI) / 180;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const corners: [number, number][] = [
    [x, y], [x + w, y], [x + w, y + h], [x, y + h],
  ];
  const rotated = corners.map(([px, py]) => {
    const dx = px - cx, dy = py - cy;
    return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
  });
  return {
    minX: Math.min(...rotated.map(c => c[0])),
    maxX: Math.max(...rotated.map(c => c[0])),
    minY: Math.min(...rotated.map(c => c[1])),
    maxY: Math.max(...rotated.map(c => c[1])),
  };
}

describe('getStripPlacements', () => {
  for (const ratio of ratios) {
    for (const layout of layouts) {
      it(`${ratio} / layout=${layout}: strips stay within canvas`, () => {
        const { w, h } = canvasSize(ratio);
        const placements = getStripPlacements(ratio, layout);

        expect(placements.length).toBeGreaterThan(0);

        for (const p of placements) {
          const sw = STRIP_W * p.scale;
          const sh = STRIP_H * p.scale;
          const bounds = rotatedBounds(p.x, p.y, sw, sh, p.angle);

          const margin = 100;
          expect(bounds.minX).toBeGreaterThan(-margin);
          expect(bounds.maxX).toBeLessThan(w + margin);
          expect(bounds.minY).toBeGreaterThan(-margin);
          expect(bounds.maxY).toBeLessThan(h + margin);
        }
      });

      if (layout === 'both') {
        it(`${ratio} / layout=both: two strips do not overlap`, () => {
          const placements = getStripPlacements(ratio, layout);
          expect(placements.length).toBe(2);
          const [a, b] = placements;
          const aRight = a.x + STRIP_W * a.scale;
          const bLeft = b.x;
          expect(aRight).toBeLessThanOrEqual(bLeft + 1);
        });
      }
    }
  }
});
