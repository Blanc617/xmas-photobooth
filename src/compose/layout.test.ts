import { describe, it, expect } from 'vitest';
import {
  getStripPlacements, canvasSize, coverCrop, STRIP_W, STRIP_H, PHOTO_W, PHOTO_H, PHOTO_X, PHOTO_Y, PHOTO_GAP, FOOTER_H,
} from './layout';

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

          expect(bounds.minX).toBeGreaterThanOrEqual(0);
          expect(bounds.maxX).toBeLessThanOrEqual(w);
          expect(bounds.minY).toBeGreaterThanOrEqual(0);
          expect(bounds.maxY).toBeLessThanOrEqual(h);
        }
      });

      if (layout === 'both') {
        it(`${ratio} / layout=both: two strips do not overlap`, () => {
          const placements = getStripPlacements(ratio, layout);
          expect(placements.length).toBe(2);
          const [a, b] = placements;
          // 기울어진 상태의 바깥 경계끼리 비교한다
          const box = (p: typeof a) => rotatedBounds(p.x, p.y, STRIP_W * p.scale, STRIP_H * p.scale, p.angle);
          expect(box(a).maxX).toBeLessThan(box(b).minX);
        });
      }
    }
  }
});

describe('strip geometry', () => {
  it('사진 4장과 여백이 사진줄 크기와 정확히 맞는다', () => {
    expect(PHOTO_X * 2 + PHOTO_W).toBe(STRIP_W);
    expect(PHOTO_Y + PHOTO_H * 4 + PHOTO_GAP * 3 + FOOTER_H).toBe(STRIP_H);
  });
});

describe('coverCrop', () => {
  for (const [sw, sh] of [[1920, 1080], [1080, 1920], [436, 349]]) {
    it(`${sw}x${sh}: 비율을 지키며 가운데를 자른다`, () => {
      const c = coverCrop(sw, sh, PHOTO_W, PHOTO_H);
      expect(c.w / c.h).toBeCloseTo(PHOTO_W / PHOTO_H, 5);
      expect(c.x).toBeGreaterThanOrEqual(-1e-9);
      expect(c.y).toBeGreaterThanOrEqual(-1e-9);
      expect(c.x * 2 + c.w).toBeCloseTo(sw, 5);
      expect(c.y * 2 + c.h).toBeCloseTo(sh, 5);
    });
  }
});
