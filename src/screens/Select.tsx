import { useEffect, useRef, useState } from 'react';

interface Props {
  shots: ImageBitmap[];  // 8장
  onDone: (selected: ImageBitmap[]) => void;  // 4장 선택 완료
  onBack: () => void;
}

const NEED = 4;

function ThumbCanvas({ shot, order }: { shot: ImageBitmap; order: number | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(shot, 0, 0, c.width, c.height);
  }, [shot]);

  return (
    <div className={`sel-thumb${order !== null ? ' sel-picked' : ''}`}>
      <canvas ref={ref} width={218} height={174} />
      {order !== null && <span className="sel-order">{order + 1}</span>}
    </div>
  );
}

export default function Select({ shots, onDone, onBack }: Props) {
  // 선택된 인덱스 (순서 보존)
  const [picked, setPicked] = useState<number[]>([]);

  const toggle = (i: number) => {
    setPicked(prev => {
      if (prev.includes(i)) return prev.filter(x => x !== i);
      if (prev.length >= NEED) return prev;  // 4장 이미 선택됨
      return [...prev, i];
    });
  };

  const done = picked.length === NEED;

  return (
    <main className="screen select">
      <div className="sel-header">
        <button className="btn btn-text" onClick={onBack}>← 다시 찍기</button>
        <p className="sel-count">
          {done ? '4장 선택 완료!' : `${picked.length} / ${NEED}장 선택`}
        </p>
      </div>

      <p className="sel-hint">사용할 사진 4장을 순서대로 골라주세요</p>

      <ol className="sel-grid" aria-label="촬영한 사진 8장">
        {shots.map((shot, i) => {
          const order = picked.indexOf(i);
          return (
            <li key={i}>
              <button
                type="button"
                className="sel-btn"
                onClick={() => toggle(i)}
                aria-pressed={order !== -1}
                aria-label={`${i + 1}번 사진${order !== -1 ? ` (${order + 1}번째 선택)` : ''}`}
              >
                <ThumbCanvas shot={shot} order={order !== -1 ? order : null} />
              </button>
            </li>
          );
        })}
      </ol>

      <div className="sel-footer">
        <button
          className="btn btn-primary sel-confirm"
          disabled={!done}
          onClick={() => onDone(picked.map(i => shots[i]))}
        >
          이 4장으로 만들기
        </button>
      </div>
    </main>
  );
}
