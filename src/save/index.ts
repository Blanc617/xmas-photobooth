/**
 * 갤러리 저장
 * - iOS/iPadOS: navigator.share({ files }) → 사용자가 "이미지 저장" 선택
 * - 그 외: <a download> 로 파일 저장
 * - 실패 시: blob URL을 반환 → 호출하는 쪽에서 <img>로 보여주고 길게 눌러 저장 안내
 */

function filename() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `christmas-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.jpg`;
}

export type SaveResult =
  | { ok: true; shared: boolean }      // 저장 성공
  | { ok: false; aborted: true }       // 공유 창을 그냥 닫은 경우 (오류 아님)
  | { ok: false; fallback: string };   // 실패 → objectURL (호출하는 쪽이 revoke)

export async function saveImage(blob: Blob): Promise<SaveResult> {
  const file = new File([blob], filename(), { type: 'image/jpeg' });

  // iOS/iPadOS: share API로 사진 앱에 직접 저장
  // 클릭 핸들러에서 직접 호출해야 함 — 비동기 작업 뒤에 share를 호출하면 iOS에서 거부됨
  if (typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return { ok: true, shared: true };
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') {
        return { ok: false, aborted: true };
      }
      // share 실패 → download 시도
    }
  }

  // 갤럭시/노트북: <a download>
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename();
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return { ok: true, shared: false };
  } catch {
    // 완전 실패 → 길게 눌러 저장 안내용 URL 반환
    const url = URL.createObjectURL(blob);
    return { ok: false, fallback: url };
  }
}

/** Canvas → JPEG Blob (품질 0.92) */
export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('toBlob failed'))),
      'image/jpeg',
      0.92,
    ),
  );
}
