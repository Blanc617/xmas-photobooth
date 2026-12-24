export type Ratio = '9:16' | '4:5';
export type Layout = '1' | '2' | 'both';

export function canvasSize(ratio: Ratio, scale = 1) {
  return ratio === '9:16'
    ? { w: 1080 * scale, h: 1920 * scale }
    : { w: 1080 * scale, h: 1350 * scale };
}

export const STRIP_W = 500;
export const STRIP_H = 1628;
export const PHOTO_W = 436;
export const PHOTO_H = 349;
export const PHOTO_X = 32;
export const PHOTO_Y = 32;
export const PHOTO_GAP = 20;
export const FOOTER_H = 140;

/** 원본에서 목표 비율에 맞는 가운데 영역 */
export function coverCrop(sw: number, sh: number, tw: number, th: number) {
  const k = Math.min(sw / tw, sh / th);
  const w = tw * k;
  const h = th * k;
  return { x: (sw - w) / 2, y: (sh - h) / 2, w, h };
}

export interface StripPlacement {
  x: number;
  y: number;
  scale: number;
  angle: number; // degrees
}

export function getStripPlacements(ratio: Ratio, layout: Layout): StripPlacement[] {
  const { w, h } = canvasSize(ratio);
  const cx = w / 2;
  const cy = h / 2;

  if (layout === '1' || layout === '2') {
    const scale = ratio === '9:16' ? 1.0 : 0.73;
    const sw = STRIP_W * scale;
    const sh = STRIP_H * scale;
    return [{ x: cx - sw / 2, y: cy - sh / 2, scale, angle: 0 }];
  }

  // both: 0.86배 (story) / 0.73배 (feed), gap=60, -2/+2도
  const scale = ratio === '9:16' ? 0.86 : 0.73;
  const gap = 60;
  const sw = STRIP_W * scale;
  const sh = STRIP_H * scale;
  const leftCx = cx - sw / 2 - gap / 2;
  const rightCx = cx + sw / 2 + gap / 2;
  const stripY = cy - sh / 2;

  return [
    { x: leftCx - sw / 2, y: stripY, scale, angle: -2 },
    { x: rightCx - sw / 2, y: stripY, scale, angle: 2 },
  ];
}
