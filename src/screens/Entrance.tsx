import { requestCamera } from '../camera';
import UploadButton from '../components/UploadButton';

interface Props {
  isDemo: boolean;
  busy: boolean;
  onEnter: () => void;
  onFiles: (files: File[]) => void;
}

export default function Entrance({ isDemo, busy, onEnter, onFiles }: Props) {
  return (
    <main className="screen entrance">
      <button
        className="btn btn-primary"
        onClick={() => {
          if (!isDemo) requestCamera().catch(() => undefined);
          onEnter();
        }}
      >
        들어가기
      </button>
      <UploadButton onFiles={onFiles} disabled={busy} />
      <p>사진은 서버에 저장되지 않아요</p>
    </main>
  );
}
