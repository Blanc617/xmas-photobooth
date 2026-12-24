import type { ReactNode } from 'react';
import type { CameraErrorKind } from '../camera';

const titles: Record<CameraErrorKind, string> = {
  denied: '카메라 권한이 꺼져 있어요',
  missing: '카메라를 찾지 못했어요',
  busy: '카메라를 켤 수 없어요',
  insecure: '이 주소에서는 카메라를 쓸 수 없어요',
};

export default function CameraHelp({ kind, actions }: { kind: CameraErrorKind; actions: ReactNode }) {
  return (
    <section className="help" role="alert">
      <h1>{titles[kind]}</h1>
      {kind === 'denied' && (
        <dl>
          <dt>아이폰</dt>
          <dd>주소창의 페이지 메뉴 → 웹사이트 설정 → 카메라 → 허용</dd>
          <dt>갤럭시</dt>
          <dd>주소창 왼쪽 아이콘 → 권한 → 카메라 → 허용</dd>
        </dl>
      )}
      {kind === 'missing' && <p>이 기기에 연결된 카메라가 없어요. 카메라를 연결한 뒤 다시 시도해 주세요.</p>}
      {kind === 'busy' && <p>다른 앱이 카메라를 쓰고 있을 수 있어요. 카메라를 쓰는 앱을 닫고 다시 시도해 주세요.</p>}
      {kind === 'insecure' && <p>카메라는 https로 시작하는 주소에서만 켤 수 있어요.</p>}
      <p>카메라 없이도 가지고 있는 사진 4장이나 8장으로 만들 수 있어요.</p>
      <div className="help-actions">{actions}</div>
    </section>
  );
}
