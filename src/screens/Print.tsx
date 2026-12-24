import type { Options } from "../types";

interface Props {
  options: Options;
  shots: ImageBitmap[];
  onNext: () => void;
}

export default function Print({ shots, onNext }: Props) {
  return (
    <div className="screen" style={{ background: 'var(--green)', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
      <h2 style={{ fontFamily: 'var(--font-ko)', color: 'var(--cream)' }}>인화 중... ({shots.length}컷)</h2>
      <button className="btn btn-primary" onClick={onNext}>
        꾸미러 가기
      </button>
    </div>
  );
}
