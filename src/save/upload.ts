import { get2d, makeCanvas } from '../compose/util';

const MAX_EDGE = 1400;

export class UploadError extends Error {
  constructor(readonly fileNames: string[]) {
    super('unreadable image');
  }
}

/**
 * 고른 순서대로 사진을 읽는다. <img>가 EXIF 회전을 한 번 적용하므로 따로 돌리지 않는다.
 * 자르기는 합성할 때 한다. 그래야 90도 회전 뒤에도 원본에서 다시 자를 수 있다.
 */
export async function readPhotos(files: File[]): Promise<ImageBitmap[]> {
  const photos: ImageBitmap[] = [];
  const failed: string[] = [];
  for (const file of files) { // 메모리를 아끼려고 한 장씩
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const { naturalWidth: w, naturalHeight: h } = img;
      if (!w || !h) throw new Error('empty image');
      const k = Math.min(1, MAX_EDGE / Math.max(w, h));
      const canvas = makeCanvas(Math.max(1, w * k), Math.max(1, h * k));
      const ctx = get2d(canvas);
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#fff'; // 투명한 PNG 대비
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      photos.push(await createImageBitmap(canvas));
      canvas.width = canvas.height = 0;
    } catch {
      failed.push(file.name);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  if (failed.length) {
    photos.forEach((p) => p.close());
    throw new UploadError(failed);
  }
  return photos;
}
