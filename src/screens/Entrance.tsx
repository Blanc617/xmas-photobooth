interface Props {
  isDemo: boolean;
  onEnter: (source: 'camera' | 'upload' | 'demo') => void;
}

export default function Entrance({ isDemo, onEnter }: Props) {
  return (
    <div className="screen" style={{ background: 'var(--navy)', alignItems: 'center', justifyContent: 'center', gap: '1.5rem' }}>
      <h1 style={{ fontFamily: 'var(--font-en)', fontSize: '3rem', color: 'var(--gold)' }}>
        Merry Christmas
      </h1>
      <p style={{ fontFamily: 'var(--font-ko)', color: 'var(--cream)', textAlign: 'center' }}>
        포토부스에 들어가기
      </p>
      <button className="btn btn-primary" onClick={() => onEnter(isDemo ? 'demo' : 'camera')}>
        {isDemo ? '데모로 시작' : '촬영 시작'}
      </button>
      <button className="btn btn-secondary" onClick={() => onEnter('upload')}>
        사진 올려서 만들기
      </button>
      <p style={{ fontSize: '0.8rem', color: 'var(--cream)', opacity: 0.7, textAlign: 'center' }}>
        사진은 서버에 저장되지 않아요
      </p>
    </div>
  );
}
