import { useCallback, useEffect, useRef, useState } from 'react';
import './index.css';
import { unlockAudio } from './audio';
import Dialog from './components/Dialog';
import SoundToggle from './components/SoundToggle';
import { releasePhotos } from './compose/strip';
import { useNavigation } from './navigation';
import { UploadError, readPhotos } from './save/upload';
import Decorate from './screens/Decorate';
import Entrance from './screens/Entrance';
import Print from './screens/Print';
import Select from './screens/Select';
import Shoot, { type ShootControl } from './screens/Shoot';
import type { Options, Screen, Source } from './types';
import { useViewport } from './viewport';

function today() { // 기기의 현지 날짜
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('.');
}

const defaultOptions = (): Options => ({
  paperId: 'nordic',
  frameId: 'classic-white',
  ratio: '9:16',
  layout: 'both',
  isBW: false,
  message: 'Merry Christmas',
  memo: today(),
  rotation: 0,
});

const isDemo = new URLSearchParams(window.location.search).get('demo') === '1';

export default function App() {
  const [shots, setShots] = useState<ImageBitmap[]>([]);
  const [source, setSource] = useState<Source>('camera');
  const [options, setOptions] = useState<Options>(defaultOptions);
  const [notice, setNotice] = useState<{ title: string; body: string } | null>(null);
  const [reading, setReading] = useState(false);
  const shootControl = useRef<ShootControl | null>(null);
  const shotsRef = useRef<ImageBitmap[]>([]);
  useViewport();

  const keepShots = useCallback((next: ImageBitmap[]) => {
    const old = shotsRef.current;
    shotsRef.current = next;
    setShots(next);
    // next에 포함된 비트맵은 아직 쓰이므로 제외하고 해제
    const nextSet = new Set(next);
    setTimeout(() => releasePhotos(old.filter(b => !nextSet.has(b))), 0);
  }, []);

  const needsConfirm = (s: Screen) => (s === 'shoot' ? !!shootControl.current?.hasShots() : shotsRef.current.length > 0);
  const { screen, push, replace, leaveTo, asking, answer } = useNavigation(needsConfirm, () => keepShots([]));

  useEffect(() => { // 묻는 동안에는 촬영을 멈춘다
    shootControl.current?.hold(asking);
  }, [asking]);

  useEffect(() => {
    window.addEventListener('pointerdown', unlockAudio);
    window.addEventListener('click', unlockAudio);
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('click', unlockAudio);
    };
  }, []);

  // 8장 촬영 완료 → 선택 화면
  const afterShoot = (photos: ImageBitmap[], from: Source) => {
    keepShots(photos);
    setSource(from);
    push('select');
  };

  // 4장 선택 완료 → 인화 화면
  const finish = (photos: ImageBitmap[]) => {
    keepShots(photos);
    setOptions((o) => ({ ...o, layout: '1', rotation: 0 }));
    push('print');
  };

  const handleFiles = async (files: File[]) => {
    if (files.length !== 4 && files.length !== 8) {
      setNotice({
        title: '사진은 4장이나 8장이 필요해요',
        body: `지금 ${files.length}장을 골랐어요. 4장이면 한 줄, 8장이면 두 줄이 만들어져요.`,
      });
      return;
    }
    setReading(true);
    try {
      const photos = await readPhotos(files);
      if (photos.length === 4) {
        keepShots(photos);
        setSource('upload');
        setOptions((o) => ({ ...o, layout: '1', rotation: 0 }));
        push('print');
      } else {
        afterShoot(photos, 'upload');
      }
    } catch (e) {
      setNotice({
        title: '열 수 없는 사진이 있어요',
        body: `${e instanceof UploadError ? `${e.fileNames.join(', ')}\n` : ''}JPG나 PNG 사진으로 다시 골라 주세요.`,
      });
    } finally {
      setReading(false);
    }
  };

  return (
    <>
      <div className="landscape-warning"><p>세로로 돌려 주세요</p></div>

      {screen === 'entrance' && (
        <Entrance isDemo={isDemo} busy={reading} onEnter={() => push('shoot')} onFiles={handleFiles} />
      )}
      {screen === 'shoot' && (
        <Shoot
          isDemo={isDemo} control={shootControl} busy={reading}
          isBW={options.isBW} onBWChange={(v) => setOptions((o) => ({ ...o, isBW: v }))}
          onDone={(s) => afterShoot(s, isDemo ? 'demo' : 'camera')}
          onExit={() => leaveTo('entrance')} onFiles={handleFiles}
        />
      )}
      {screen === 'select' && (
        <Select
          shots={shots}
          onDone={finish}
          onBack={() => leaveTo('shoot')}
        />
      )}
      {screen === 'print' && <Print shots={shots} options={options} onNext={() => replace('decorate')} />}
      {screen === 'decorate' && (
        <Decorate
          shots={shots} source={source} options={options} onOptionsChange={setOptions}
          onReshoot={() => leaveTo('shoot')} onRestart={() => leaveTo('entrance')}
        />
      )}

      <SoundToggle />

      {reading && <div className="dialog-back" role="status"><p className="reading">사진을 읽고 있어요</p></div>}
      {asking && (
        <Dialog
          title="찍은 사진이 사라져요" onClose={() => answer(false)}
          actions={(
            <>
              <button className="btn btn-primary" onClick={() => answer(false)}>계속하기</button>
              <button className="btn btn-outline" onClick={() => answer(true)}>나가기</button>
            </>
          )}
        >
          <p>지금 나가면 사진을 되돌릴 수 없어요.</p>
        </Dialog>
      )}
      {notice && (
        <Dialog
          title={notice.title} onClose={() => setNotice(null)}
          actions={<button className="btn btn-primary" onClick={() => setNotice(null)}>확인</button>}
        >
          <p className="pre">{notice.body}</p>
        </Dialog>
      )}
    </>
  );
}
