import { frameStyle } from './frames';
import {
  FOOTER_H, PHOTO_GAP, PHOTO_H, PHOTO_W, PHOTO_X, PHOTO_Y, STRIP_H, STRIP_W, coverCrop,
} from './layout';
import { get2d, makeCanvas, type Ctx } from './util';

export type Photo = ImageBitmap;
export type Rotation = 0 | 90 | 180 | 270;

const HANGUL = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/;
const messageFont = (text: string) =>
  HANGUL.test(text) ? '"Nanum Pen Script", cursive' : '"Pinyon Script", "Nanum Pen Script", cursive';
const MEMO_FONT = '"Nanum Pen Script", cursive';

/** 합성 전에 쓰는 글꼴을 모두 불러온다. 실패해도 기본 글꼴로 진행한다. */
export async function loadStripFonts(message: string, memo: string) {
  await Promise.all([
    document.fonts.load('56px "Pinyon Script"', message || 'A'),
    document.fonts.load('56px "Nanum Pen Script"', message || '가'),
    document.fonts.load('28px "Nanum Pen Script"', memo || '0'),
  ]).catch(() => undefined);
}

/** 컬러 픽셀을 대비를 조금 높인 흑백으로 바꾼다 */
export function toMono(data: Uint8ClampedArray) {
  for (let i = 0; i < data.length; i += 4) {
    const y = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    data[i] = data[i + 1] = data[i + 2] = (y - 128) * 1.14 + 132;
  }
}

const PREP = 2; // 저장본에서 가장 크게 쓰이는 배율
const prepared = new WeakMap<Photo, { key: string; canvas: HTMLCanvasElement }>();

/** 회전 → 436:349로 자르기 → 흑백. 미리보기와 저장본이 같은 결과를 쓴다. */
function preparePhoto(photo: Photo, rotation: Rotation, isBW: boolean): HTMLCanvasElement {
  const key = `${rotation}|${isBW}`;
  const hit = prepared.get(photo);
  if (hit?.key === key) return hit.canvas;
  const canvas = hit?.canvas ?? makeCanvas(PHOTO_W * PREP, PHOTO_H * PREP);
  const ctx = get2d(canvas, { willReadFrequently: true });
  const { width: cw, height: ch } = canvas;
  const turned = rotation % 180 !== 0;
  const tw = turned ? ch : cw;
  const th = turned ? cw : ch;
  const crop = coverCrop(photo.width, photo.height, tw, th);
  ctx.save();
  ctx.imageSmoothingQuality = 'high';
  ctx.translate(cw / 2, ch / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.drawImage(photo, crop.x, crop.y, crop.w, crop.h, -tw / 2, -th / 2, tw, th);
  ctx.restore();
  if (isBW) {
    const image = ctx.getImageData(0, 0, cw, ch);
    toMono(image.data);
    ctx.putImageData(image, 0, 0);
  }
  prepared.set(photo, { key, canvas });
  return canvas;
}

/** 한 줄로 가운데 정렬. 폭을 넘으면 글자 크기를 줄인다. */
function fitText(ctx: Ctx, text: string, family: string, max: number, cy: number) {
  const setSize = (size: number) => { ctx.font = `${size}px ${family}`; };
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  let size = max;
  let m: TextMetrics;
  let width: number;
  for (;;) {
    setSize(size);
    m = ctx.measureText(text);
    // 필기체는 글자 폭 밖으로 획이 나가므로 실제로 칠해지는 범위로 잰다
    width = Math.max(m.width, m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
    if (width <= PHOTO_W || size <= 8) break;
    size = Math.max(8, Math.min(size - 0.5, size * (PHOTO_W / width)));
  }
  const ink = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const x = STRIP_W / 2 - ink / 2 + m.actualBoundingBoxLeft;
  const y = cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  ctx.fillText(text, x, y);
}

export interface StripInput {
  photos: Photo[]; // 4장
  frameId: string;
  isBW: boolean;
  rotation: Rotation;
  message: string;
  memo: string;
}

/** 500 x 1628 좌표에 사진줄 하나를 그린다. pixelScale은 그림자 크기 보정용. */
export function drawStrip(ctx: Ctx, input: StripInput, pixelScale: number, shadow = true) {
  const style = frameStyle(input.frameId);
  ctx.save();
  if (shadow) { // canvas 그림자는 transform의 영향을 받지 않는다
    ctx.shadowColor = 'rgba(20,8,4,.5)';
    ctx.shadowBlur = 34 * pixelScale;
    ctx.shadowOffsetX = 4 * pixelScale;
    ctx.shadowOffsetY = 14 * pixelScale;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, STRIP_W, STRIP_H);
    ctx.shadowColor = 'transparent';
  }
  style.draw(ctx);

  ctx.imageSmoothingQuality = 'high';
  input.photos.slice(0, 4).forEach((photo, i) => {
    const y = PHOTO_Y + i * (PHOTO_H + PHOTO_GAP);
    ctx.drawImage(preparePhoto(photo, input.rotation, input.isBW), PHOTO_X, y, PHOTO_W, PHOTO_H);
    ctx.strokeStyle = 'rgba(0,0,0,.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(PHOTO_X, y, PHOTO_W, PHOTO_H);
  });

  const top = STRIP_H - FOOTER_H;
  const message = input.message.trim();
  const memo = input.memo.trim();
  if (message) {
    ctx.fillStyle = style.text;
    fitText(ctx, message, messageFont(message), 56, memo ? top + 51 : top + FOOTER_H / 2);
  }
  if (memo) {
    ctx.fillStyle = style.memo;
    fitText(ctx, memo, MEMO_FONT, 28, message ? top + 109 : top + FOOTER_H / 2);
  }

  ctx.strokeStyle = style.edge;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, STRIP_W - 2, STRIP_H - 2);
  ctx.restore();
}

/** 다 쓴 사진과 합성용 캔버스를 해제한다 */
export function releasePhotos(photos: Photo[]) {
  for (const p of photos) {
    const hit = prepared.get(p);
    if (hit) hit.canvas.width = hit.canvas.height = 0;
    prepared.delete(p);
    p.close();
  }
}
