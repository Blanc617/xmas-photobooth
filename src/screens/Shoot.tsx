import { Source } from '../types';

interface Props {
  isDemo: boolean;
  source: Source;
  onDone: (shots: ImageBitmap[]) => void;
  onBack: () => void;
}

export default function Shoot({ onDone, onBack }: Props) {
  const handleDemoShots = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 436;
    canvas.height = 349;
    const ctx = canvas.getContext('2d')!;
    const shots: ImageBitmap[] = [];
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = `hsl(${i * 45}, 50%, 40%)`;
      ctx.fillRect(0, 0, 436, 349);
      ctx.fillStyle = 'white';
      ctx.font = '48px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${i + 1}`, 218, 190);
      const bmp = await createImageBitmap(canvas);
      shots.push(bmp);
    }
    onDone(shots);
  };

  return (
    <div className="screen" style={{ background: 'var(--wine)', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
      <h2 style={{ fontFamily: 'var(--font-ko)', color: 'var(--cream)' }}>촬영 화면 (구현 예정)</h2>
      <button className="btn btn-primary" onClick={handleDemoShots}>
        테스트용: 8컷 더미 생성
      </button>
      <button className="btn btn-secondary" onClick={onBack}>
        나가기
      </button>
    </div>
  );
}
