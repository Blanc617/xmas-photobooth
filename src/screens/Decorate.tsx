import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { canvasSize } from '../compose/layout';
import { paperSwatch } from '../compose/papers';
import { EXPORT_SCALE, loadStripFonts, renderComposite } from '../compose/render';
import { canvasToBlob, saveImage } from '../save';
import { frames } from '../data/frames';
import { papers } from '../data/papers';
import type { Layout, Options, Source } from '../types';

interface Props {
  shots: ImageBitmap[];
  source: Source;
  options: Options;
  onOptionsChange: (o: Options) => void;
  onReshoot: () => void;
  onRestart: () => void;
}

const MAX_TEXT = 20;

function Preview({ shots, options }: { shots: ImageBitmap[]; options: Options }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const { w, h } = canvasSize(options.ratio);

  useEffect(() => {
    let live = true;
    const draw = () => {
      const c = canvas.current;
      if (!live || !c || !shots.length) return;
      try {
        // 화면에 보이는 크기에 맞춘 작은 캔버스
        const scale = Math.min(1, ((c.clientHeight || 340) * Math.min(3, window.devicePixelRatio || 1)) / h);
        renderComposite(c, shots, options, Math.max(0.3, scale));
        setFailed(false);
      } catch {
        setFailed(true);
      }
    };
    const frame = requestAnimationFrame(draw);
    // 글꼴이 늦게 오면 한 번 더 그린다
    void loadStripFonts(options.message, options.memo).then(draw);
    return () => { live = false; cancelAnimationFrame(frame); };
  }, [shots, options, h, attempt]);

  return (
    <div className="preview">
      <canvas ref={canvas} style={{ aspectRatio: `${w} / ${h}` }} role="img" aria-label="완성본 미리보기" />
      {failed && (
        <div className="preview-error" role="alert">
          <p>미리보기를 만들지 못했어요. 찍은 사진은 그대로 있어요.</p>
          <button className="btn btn-primary" onClick={() => setAttempt((n) => n + 1)}>다시 시도</button>
        </div>
      )}
    </div>
  );
}

function Group({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  return (
    <section className="field">
      <h2>{label}</h2>
      <div className={className} role="group" aria-label={label}>{children}</div>
    </section>
  );
}

const frameColors: Record<string, [string, string]> = {
  'classic-white': ['#fffefb', '#7E1620'],
  'film-black': ['#1b1918', '#F6ECD9'],
  'santa-red': ['#a81c2a', '#F6ECD9'],
  'tree-green': ['#1f4a39', '#D9AE5F'],
};

export default function Decorate({ shots, source, options, onOptionsChange, onReshoot, onRestart }: Props) {
  const set = (patch: Partial<Options>) => onOptionsChange({ ...options, ...patch });
  const single = shots.length <= 4;

  // 저장본 미리 생성 (300ms 디바운스)
  const [blob, setBlob] = useState<Blob | null>(null);
  const [blobKey, setBlobKey] = useState('');
  const [building, setBuilding] = useState(false);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const exportCanvas = useRef<HTMLCanvasElement | null>(null);

  const optionsKey = JSON.stringify(options);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setBlob(null);
    setBuilding(true);
    timerRef.current = setTimeout(async () => {
      try {
        if (!exportCanvas.current) exportCanvas.current = document.createElement('canvas');
        await loadStripFonts(options.message, options.memo);
        renderComposite(exportCanvas.current, shots, options, EXPORT_SCALE);
        const b = await canvasToBlob(exportCanvas.current);
        setBlob(b);
        setBlobKey(optionsKey);
      } catch {
        setBlob(null);
      } finally {
        setBuilding(false);
      }
    }, 300);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shots, optionsKey]);

  // fallbackUrl 해제
  useEffect(() => () => { if (fallbackUrl) URL.revokeObjectURL(fallbackUrl); }, [fallbackUrl]);

  const ready = blob !== null && blobKey === optionsKey && !building;

  const handleSave = useCallback(async () => {
    if (!blob) return;
    setFallbackUrl(null);
    setSaveMsg(null);
    const result = await saveImage(blob);
    if ('aborted' in result) return; // 공유 창만 닫은 것 — 아무것도 표시 안 함
    if (result.ok) {
      setSaveMsg(result.shared ? '사진 앱에서 저장을 선택해 주세요' : '갤러리의 Download 앨범을 확인하세요');
    } else {
      setFallbackUrl(result.fallback);
    }
  }, [blob]);

  const segment = <K extends keyof Options>(key: K, items: [Options[K], string, boolean?][]) =>
    items.map(([value, name, disabled]) => (
      <button
        key={String(value)} type="button" aria-pressed={options[key] === value} disabled={disabled}
        onClick={() => set({ [key]: value } as Partial<Options>)}
      >
        {name}
      </button>
    ));

  return (
    <main className="screen decorate">
      <Preview shots={shots} options={options} />

      <div className="controls">
        <Group label="배경지" className="papers">
          {papers.map((p) => (
            <button key={p.id} type="button" aria-pressed={options.paperId === p.id} onClick={() => set({ paperId: p.id })}>
              <img src={paperSwatch(p.id)} alt="" />
              <span>{p.name}</span>
            </button>
          ))}
        </Group>

        <Group label="프레임" className="frames">
          {frames.map((f) => (
            <button key={f.id} type="button" aria-pressed={options.frameId === f.id} onClick={() => set({ frameId: f.id })}>
              <svg viewBox="0 0 40 52" aria-hidden="true">
                <rect x="1" y="1" width="38" height="50" fill={frameColors[f.id][0]} stroke="#b99a6a" strokeWidth=".8" />
                <path d="M5 5h30v16H5zM5 24h30v16H5z" fill="#8f8a84" />
                <path d="M13 46h14" stroke={frameColors[f.id][1]} strokeWidth="1.8" />
              </svg>
              <span>{f.name}</span>
            </button>
          ))}
        </Group>

        <Group label="사진 색" className="segment">
          {segment('isBW', [[true, '흑백'], [false, '컬러']])}
        </Group>
        <Group label="비율" className="segment">
          {segment('ratio', [['9:16', '스토리 9:16'], ['4:5', '피드 4:5']])}
        </Group>
        <Group label="구성" className="segment">
          {segment('layout', [['1', '1번 줄'], ['2', '2번 줄', single], ['both', '2줄 함께', single]] as [Layout, string, boolean?][])}
        </Group>

        <section className="field texts">
          <label>
            <span>문구</span>
            <input
              type="text" value={options.message} maxLength={MAX_TEXT} enterKeyHint="done" autoComplete="off"
              onChange={(e) => set({ message: e.target.value })}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur(); }}
              onBlur={() => set({ message: options.message.slice(0, MAX_TEXT) })}
            />
          </label>
          <label>
            <span>메모</span>
            <input
              type="text" value={options.memo} maxLength={MAX_TEXT} enterKeyHint="done" autoComplete="off"
              onChange={(e) => set({ memo: e.target.value })}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur(); }}
              onBlur={() => set({ memo: options.memo.slice(0, MAX_TEXT) })}
            />
          </label>
        </section>

        {source === 'upload' && (
          <button
            type="button" className="btn btn-outline wide"
            onClick={() => set({ rotation: ((options.rotation + 90) % 360) as Options['rotation'] })}
          >
            사진 90도 회전
          </button>
        )}

        <div className="again">
          <button type="button" className="btn btn-outline" onClick={onReshoot}>다시 찍기</button>
          <button type="button" className="btn btn-outline" onClick={onRestart}>처음으로</button>
        </div>
      </div>

      {fallbackUrl && (
        <div className="fallback-save" role="alert">
          <p>사진을 길게 눌러 저장하세요</p>
          <img src={fallbackUrl} alt="저장할 사진" />
        </div>
      )}

      {saveMsg && (
        <div className="save-msg" role="status" onClick={() => setSaveMsg(null)}>
          <p>{saveMsg}</p>
        </div>
      )}

      <div className="savebar">
        <button
          type="button" className="btn btn-save"
          disabled={!ready}
          onClick={handleSave}
        >
          {building ? '준비 중…' : ready ? '저장하기' : '준비 중…'}
        </button>
      </div>
    </main>
  );
}
