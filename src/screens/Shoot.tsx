import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { playShutter, playTick } from '../audio';
import {
  CameraError, cameraAlive, captureFrame, demoShot, releaseCamera, requestCamera, type CameraErrorKind,
} from '../camera';
import CameraHelp from '../components/CameraHelp';
import Dialog from '../components/Dialog';
import PoseArt from '../components/PoseArt';
import UploadButton from '../components/UploadButton';
import { poseSvg } from '../data/poseArt';
import { poses } from '../data/poses';

/** 뒤로 가기 확인창이 떠 있는 동안 App이 촬영을 멈추고 잇는 통로 */
export interface ShootControl {
  hasShots: () => boolean;
  hold: (on: boolean) => void;
}

interface Props {
  isDemo: boolean;
  control: RefObject<ShootControl | null>;
  busy: boolean;
  isBW: boolean;
  onBWChange: (v: boolean) => void;
  onDone: (shots: ImageBitmap[]) => void;
  onExit: () => void;
  onFiles: (files: File[]) => void;
}

type Phase = 'loading' | 'ready' | 'running' | 'error';
const TOTAL = poses.length;

function Thumb({ shot, isBW }: { shot: ImageBitmap; isBW: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    c?.getContext('2d')?.drawImage(shot, 0, 0, c.width, c.height);
  }, [shot]);
  return <canvas ref={ref} width={109} height={87} style={isBW ? { filter: 'grayscale(1) contrast(1.14)' } : undefined} />;
}

export default function Shoot({ isDemo, control, busy, isBW, onBWChange, onDone, onExit, onFiles }: Props) {
  const [phase, setPhase] = useState<Phase>(isDemo ? 'ready' : 'loading');
  const [error, setError] = useState<CameraErrorKind>('denied');
  const [shots, setShots] = useState<ImageBitmap[]>([]);
  const [count, setCount] = useState(0);
  const [flash, setFlash] = useState(0);
  const [showPose, setShowPose] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const taken = useRef<ImageBitmap[]>([]);
  const timer = useRef(0);
  const run = useRef(0); // 번호가 바뀌면 이전 촬영 흐름은 모두 무효
  const running = useRef(false);
  const startedAt = useRef(0);
  const held = useRef(false);
  const alive = useRef(true);
  const lock = useRef<WakeLockSentinel | null>(null);
  const done = useRef(onDone);
  done.current = onDone;

  const cancel = useCallback(() => {
    run.current++;
    clearTimeout(timer.current);
    setCount(0);
  }, []);

  const releaseLock = useCallback(() => {
    void lock.current?.release().catch(() => undefined);
    lock.current = null;
  }, []);

  const fail = useCallback((e: unknown) => {
    cancel();
    running.current = false;
    releaseCamera();
    releaseLock();
    stream.current = null;
    setError(e instanceof CameraError ? e.kind : 'busy');
    setPhase('error');
  }, [cancel, releaseLock]);

  /** 카메라를 열어 화면에 붙인다. 이미 살아 있으면 그대로 쓴다. */
  const connect = useCallback(async () => {
    const s = await requestCamera();
    if (!alive.current) return;
    stream.current = s;
    const v = video.current;
    if (!v) return;
    if (v.srcObject !== s) v.srcObject = s;
    await v.play().catch(() => undefined);
    if (!v.videoWidth) {
      await new Promise<void>((resolve, reject) => {
        const t = setTimeout(() => reject(new CameraError('busy')), 8000);
        v.addEventListener('loadeddata', () => { clearTimeout(t); resolve(); }, { once: true });
      });
    }
  }, []);

  const start = useCallback(async () => {
    cancel();
    const id = run.current;
    running.current = true;
    setPhase('running');
    const wait = (ms: number) => new Promise<void>((r) => { timer.current = window.setTimeout(r, ms); });
    const second = isDemo ? 130 : 1000;
    try {
      if (!lock.current) {
        navigator.wakeLock?.request('screen').then((l) => {
          if (alive.current && running.current && !lock.current) lock.current = l;
          else void l.release();
        }).catch(() => undefined);
      }
      while (taken.current.length < TOTAL) {
        const i = taken.current.length;
        for (let n = 3; n > 0; n--) {
          setCount(n);
          playTick(n === 1);
          await wait(second);
          if (id !== run.current) return;
        }
        setCount(0);
        setFlash((f) => f + 1);
        playShutter();
        const shot = isDemo
          ? await demoShot(poseSvg(i + 1, 'width="872" height="698"'), i * 45)
          : await captureFrame(video.current!);
        if (id !== run.current) { shot.close(); return; }
        taken.current = [...taken.current, shot];
        setShots(taken.current);
        await wait(second * 0.7);
        if (id !== run.current) return;
      }
      running.current = false;
      releaseCamera();
      releaseLock();
      const result = taken.current;
      taken.current = []; // 이제 App이 관리한다
      done.current(result);
    } catch (e) {
      if (id === run.current) fail(e);
    }
  }, [cancel, fail, isDemo, releaseLock]);

  const open = useCallback(async () => {
    setPhase('loading');
    try {
      await connect();
      if (alive.current) {
        if (running.current && !held.current && !document.hidden) void start();
        else setPhase('ready');
      }
    } catch (e) {
      if (alive.current) fail(e);
    }
  }, [connect, fail, start]);

  useEffect(() => {
    alive.current = true;
    if (!isDemo) void open();
    return () => {
      alive.current = false;
      running.current = false;
      run.current++;
      clearTimeout(timer.current);
      releaseCamera();
      releaseLock();
      taken.current.forEach((b) => b.close());
      taken.current = [];
    };
  }, [isDemo, open, releaseLock]);

  // 다른 앱에 다녀오면 카메라를 확인하고 찍던 컷의 카운트다운부터 잇는다
  const resume = useCallback(async () => {
    if (held.current || document.hidden) return;
    if (!isDemo && stream.current) {
      const s = stream.current;
      const ok = await cameraAlive(s);
      if (!alive.current || held.current || document.hidden) return;
      if (!ok) releaseCamera();
      try {
        await connect();
      } catch (e) {
        if (alive.current) fail(e);
        return;
      }
      if (!alive.current || held.current || document.hidden) return;
    }
    if (running.current) void start();
  }, [connect, fail, isDemo, start]);

  useEffect(() => {
    const onChange = () => {
      if (document.hidden) {
        cancel();
        releaseLock();
      } else void resume();
    };
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, [cancel, releaseLock, resume]);

  useEffect(() => {
    control.current = {
      hasShots: () => taken.current.length > 0,
      hold: (on) => {
        if (held.current === on) return;
        held.current = on;
        if (on) cancel();
        else void resume();
      },
    };
    return () => { control.current = null; };
  }, [cancel, control, resume]);

  const restart = () => {
    cancel();
    running.current = false;
    releaseLock();
    taken.current.forEach((b) => b.close());
    taken.current = [];
    setShots([]);
    setPhase('ready');
  };

  const now = Math.min(shots.length, TOTAL - 1);
  const isRunning = phase === 'running';
  const pose = poses[now];
  const next = poses[now + 1];

  if (phase === 'error') {
    return (
      <main className="screen shoot">
        <CameraHelp
          kind={error}
          actions={(
            <>
              <button className="btn btn-primary" onClick={() => void open()}>다시 시도</button>
              <UploadButton onFiles={onFiles} disabled={busy} />
              <button className="btn btn-text" onClick={onExit}>나가기</button>
            </>
          )}
        />
      </main>
    );
  }

  return (
    <main className="screen shoot">
      <div className="topbar">
        <button className="btn btn-text" onClick={onExit}>나가기</button>
        {isRunning && <button className="btn btn-text" onClick={restart}>처음부터 다시</button>}
      </div>

      <section className={`pose-row ${showPose ? '' : 'is-hidden'}`} aria-live="polite">
        <div className="pose-card" key={pose.id}>
          <PoseArt id={pose.id} />
          <div>
            <small>{now + 1}번째 포즈</small>
            <strong>{pose.name}</strong>
            <p>{pose.description}</p>
          </div>
        </div>
        {next && (
          <div className="pose-next">
            <small>다음</small>
            <PoseArt id={next.id} />
            <span>{next.name}</span>
          </div>
        )}
      </section>

      <section className="machine" aria-label="카메라">
        <div className="machine-top">
          <i className={`lamp ${isRunning ? 'on' : ''}`} />
          <span className="machine-name">Photo Booth</span>
          <span className="machine-state">{isRunning ? '촬영 중' : phase === 'loading' ? '준비 중' : '대기'}</span>
        </div>
        <div className="viewfinder">
          {isDemo
            ? <div className="demo-view"><PoseArt id={pose.id} /></div>
            : <video ref={video} playsInline muted autoPlay style={isBW ? { filter: 'grayscale(1) contrast(1.14)' } : undefined} />}
          {phase === 'loading' && <p className="view-note">카메라를 켜고 있어요</p>}
          {count > 0 && <b className="count" key={`${now}-${count}`} role="timer">{count}</b>}
          {flash > 0 && <i className="flash" key={flash} />}
        </div>
      </section>

      <section className="thumbs-wrap" aria-label="찍은 사진">
        <p className="progress"><b>{shots.length}/{TOTAL}</b></p>
        <ol className="thumbs">
          {poses.map((p, i) => (
            <li key={p.id} className={i === shots.length ? 'current' : ''}>
              {shots[i] ? <Thumb shot={shots[i]} isBW={isBW} /> : <span>{i + 1}</span>}
            </li>
          ))}
        </ol>
      </section>

      <div className="shoot-actions">
        {isRunning ? (
          <button className="btn btn-secondary" onClick={() => {
            // "시작"을 두 번 누를 때 같은 자리의 이 버튼까지 눌리지 않게
            if (Date.now() - startedAt.current > 700) setShowPose((v) => !v);
          }}>
            {showPose ? '포즈 안내 숨기기' : '포즈 안내 보기'}
          </button>
        ) : (
          <>
            <button className="btn btn-secondary" onClick={() => setShowAll(true)}>포즈 모두 보기</button>
            <div className="bw-toggle" role="group" aria-label="사진 색">
              <button
                type="button"
                className={`bw-btn${isBW ? ' active' : ''}`}
                aria-pressed={isBW}
                onClick={() => onBWChange(true)}
              >흑백</button>
              <button
                type="button"
                className={`bw-btn${!isBW ? ' active' : ''}`}
                aria-pressed={!isBW}
                onClick={() => onBWChange(false)}
              >컬러</button>
            </div>
            <button
              className="btn btn-primary btn-start" disabled={phase !== 'ready'}
              onClick={() => {
                if (running.current) return;
                startedAt.current = Date.now();
                void start();
              }}
            >
              시작
            </button>
          </>
        )}
      </div>

      {showAll && (
        <Dialog
          title="여덟 가지 포즈" onClose={() => setShowAll(false)}
          actions={<button className="btn btn-primary" onClick={() => setShowAll(false)}>닫기</button>}
        >
          <ol className="pose-grid">
            {poses.map((p) => (
              <li key={p.id}>
                <PoseArt id={p.id} />
                <strong>{p.id}. {p.name}</strong>
                <span>{p.description}</span>
              </li>
            ))}
          </ol>
        </Dialog>
      )}
    </main>
  );
}
