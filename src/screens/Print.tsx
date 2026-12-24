import { useEffect, useRef, useState } from 'react';
import { playPrint } from '../audio';
import { drawStrip } from '../compose/strip';
import { STRIP_W, STRIP_H } from '../compose/layout';
import { stripInput } from '../compose/render';
import type { Options } from '../types';

interface Props {
  shots: ImageBitmap[];
  options: Options;
  onNext: () => void;
}

const DURATION = 4000;
const SCALE = 0.28;

function StripCanvas({ shots, options, index }: { shots: ImageBitmap[]; options: Options; index: 0 | 1 }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c || !shots.length) return;
    c.width = Math.round(STRIP_W * SCALE);
    c.height = Math.round(STRIP_H * SCALE);
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.scale(SCALE, SCALE);
    const start = index * 4;
    drawStrip(ctx, stripInput(shots.slice(start, start + 4), options), SCALE * 2);
  }, [shots, options, index]);

  return <canvas ref={ref} aria-hidden="true" />;
}

export default function Print({ shots, options, onNext }: Props) {
  const [done, setDone] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const count = shots.length <= 4 ? 1 : 2;
  const stopSound = useRef<(() => void) | null>(null);

  useEffect(() => {
    stopSound.current = playPrint(DURATION / 1000);
    const t = setTimeout(() => setDone(true), DURATION);
    return () => {
      clearTimeout(t);
      stopSound.current?.();
    };
  }, []);

  const skip = () => {
    if (done) return;
    stopSound.current?.();
    setSkipped(true);
    setDone(true);
  };

  return (
    <main className="screen print" onClick={skip}>
      <p className="print-label">인화 중</p>

      <div className={`print-strips count-${count}`}>
        <div className={`print-strip-wrap strip-wrap-0${!skipped ? ' drop' : ' dropped'}`}>
          <StripCanvas shots={shots} options={options} index={0} />
        </div>
        {count === 2 && (
          <div className={`print-strip-wrap strip-wrap-1${!skipped ? ' drop' : ' dropped'}`}>
            <StripCanvas shots={shots} options={options} index={1} />
          </div>
        )}
      </div>

      {!done && <p className="print-hint">화면을 누르면 건너뛸 수 있어요</p>}

      {done && (
        <button className="btn btn-primary print-next" onClick={(e) => { e.stopPropagation(); onNext(); }} autoFocus>
          꾸미러 가기
        </button>
      )}
    </main>
  );
}
