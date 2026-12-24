import type { Source, Options } from '../types';

interface Props {
  shots: ImageBitmap[];
  source: Source;
  options: Options;
  onOptionsChange: (o: Options) => void;
  onReshoot: () => void;
  onRestart: () => void;
}

export default function Decorate({ shots, options, onReshoot, onRestart }: Props) {
  return (
    <div className="screen" style={{ background: 'var(--cream)', color: 'var(--dark)', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
      <h2 style={{ fontFamily: 'var(--font-ko)' }}>꾸미기 ({shots.length}컷)</h2>
      <p>배경지: {options.paperId} / 프레임: {options.frameId}</p>
      <button className="btn btn-primary" style={{ background: 'var(--wine)', color: 'var(--cream)' }}>
        저장하기
      </button>
      <button className="btn btn-secondary" style={{ color: 'var(--dark)', borderColor: 'var(--dark)' }} onClick={onReshoot}>
        다시 찍기
      </button>
      <button className="btn btn-secondary" style={{ color: 'var(--dark)', borderColor: 'var(--dark)' }} onClick={onRestart}>
        처음으로
      </button>
    </div>
  );
}
