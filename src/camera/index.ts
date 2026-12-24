import { PHOTO_H, PHOTO_W, coverCrop } from '../compose/layout';
import { get2d, makeCanvas } from '../compose/util';

export type CameraErrorKind = 'insecure' | 'denied' | 'missing' | 'busy';

export class CameraError extends Error {
  constructor(readonly kind: CameraErrorKind) {
    super(kind);
  }
}

function classify(e: unknown): CameraErrorKind {
  const name = e instanceof Error ? e.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'denied';
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'missing';
  return 'busy';
}

async function open(): Promise<MediaStream> {
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) throw new CameraError('insecure');
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } },
    });
  } catch (first) {
    if (classify(first) === 'denied') throw new CameraError('denied');
    try {
      return await navigator.mediaDevices.getUserMedia({ audio: false, video: true });
    } catch (second) {
      throw new CameraError(classify(second));
    }
  }
}

let current: Promise<MediaStream> | null = null;

/** 커튼을 누를 때 먼저 부르고, 촬영 화면이 같은 요청을 이어받는다. */
export function requestCamera(): Promise<MediaStream> {
  if (!current) {
    const p = open();
    current = p;
    p.catch(() => { if (current === p) current = null; });
  }
  return current;
}

/** 아직 권한을 기다리는 중이어도, 나중에 열리는 즉시 꺼진다. */
export function releaseCamera() {
  const p = current;
  current = null;
  p?.then((s) => s.getTracks().forEach((t) => t.stop())).catch(() => undefined);
}

/** 앱을 다녀온 뒤 카메라가 살아 있는지 본다. 잠깐 멈춘(muted) 상태는 기다려 준다. */
export async function cameraAlive(stream: MediaStream): Promise<boolean> {
  const track = stream.getVideoTracks()[0];
  for (let i = 0; i < 8; i++) {
    if (!track || track.readyState !== 'live') return false;
    if (!track.muted) return true;
    await new Promise((r) => setTimeout(r, 200));
  }
  return false;
}

const MAX_EDGE = 1400;

/** 미리보기에 보이는 그대로(가운데 436:349, 좌우 반전) 컬러로 찍는다 */
export async function captureFrame(video: HTMLVideoElement): Promise<ImageBitmap> {
  const crop = coverCrop(video.videoWidth, video.videoHeight, PHOTO_W, PHOTO_H);
  const w = Math.round(Math.min(MAX_EDGE, crop.w));
  const canvas = makeCanvas(w, (w * PHOTO_H) / PHOTO_W);
  const ctx = get2d(canvas);
  ctx.imageSmoothingQuality = 'high';
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, crop.x, crop.y, crop.w, crop.h, 0, 0, canvas.width, canvas.height);
  const bitmap = await createImageBitmap(canvas);
  canvas.width = canvas.height = 0;
  return bitmap;
}

/** 데모 모드: 포즈 일러스트를 사진처럼 만든다 */
export async function demoShot(svg: string, hue: number): Promise<ImageBitmap> {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const canvas = makeCanvas(PHOTO_W * 2, PHOTO_H * 2);
  const ctx = get2d(canvas);
  const { width: w, height: h } = canvas;
  const g = ctx.createRadialGradient(w / 2, h * 0.4, 0, w / 2, h * 0.4, w * 0.7);
  g.addColorStop(0, `hsl(${hue} 45% 88%)`);
  g.addColorStop(1, `hsl(${hue} 38% 62%)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, w * 0.8);
  return createImageBitmap(canvas);
}
