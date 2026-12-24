import type { Options } from '../types';
import { STRIP_H, STRIP_W, canvasSize, getStripPlacements } from './layout';
import { cachedPaper, drawPaper } from './papers';
import { drawStrip, type Photo, type StripInput } from './strip';
import { get2d } from './util';

export { loadStripFonts } from './strip';

export const EXPORT_SCALE = 2;

/**
 * 배경지 위에 사진줄을 올린다. 미리보기와 저장본은 scale만 다르다.
 * 저장본(scale 2)의 배경지는 메모리를 아끼려고 캐시하지 않고 바로 그린다.
 */
export function renderComposite(canvas: HTMLCanvasElement, shots: Photo[], options: Options, scale: number) {
  const { w, h } = canvasSize(options.ratio);
  const cw = Math.round(w * scale);
  const ch = Math.round(h * scale);
  if (canvas.width !== cw) canvas.width = cw;
  if (canvas.height !== ch) canvas.height = ch;
  const ctx = get2d(canvas);
  ctx.setTransform(cw / w, 0, 0, ch / h, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  if (scale > 1) drawPaper(ctx, options.paperId, options.ratio);
  else ctx.drawImage(cachedPaper(options.paperId, options.ratio), 0, 0, w, h);

  const lines = options.layout === 'both' ? [0, 1] : [options.layout === '2' ? 1 : 0];
  getStripPlacements(options.ratio, options.layout).forEach((p, i) => {
    const start = lines[i] * 4;
    ctx.save();
    ctx.translate(p.x + (STRIP_W * p.scale) / 2, p.y + (STRIP_H * p.scale) / 2);
    ctx.rotate((p.angle * Math.PI) / 180);
    ctx.scale(p.scale, p.scale);
    ctx.translate(-STRIP_W / 2, -STRIP_H / 2);
    drawStrip(ctx, stripInput(shots.slice(start, start + 4), options), p.scale * scale);
    ctx.restore();
  });
}

export function stripInput(photos: Photo[], o: Options): StripInput {
  return { photos, frameId: o.frameId, isBW: o.isBW, rotation: o.rotation, message: o.message, memo: o.memo };
}
