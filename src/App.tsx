import { useState, useEffect } from 'react';
import './index.css';
import { Screen, Source, Options } from './types';
import Entrance from './screens/Entrance';
import Shoot from './screens/Shoot';
import Print from './screens/Print';
import Decorate from './screens/Decorate';

const defaultOptions: Options = {
  paperId: 'nordic',
  frameId: 'classic-white',
  ratio: '9:16',
  layout: 'both',
  isBW: true,
  message: 'Merry Christmas',
  memo: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
  rotation: 0,
};

export default function App() {
  const [screen, setScreen] = useState<Screen>('entrance');
  const [shots, setShots] = useState<ImageBitmap[]>([]);
  const [source, setSource] = useState<Source>('camera');
  const [options, setOptions] = useState<Options>(defaultOptions);

  const isDemo = new URLSearchParams(window.location.search).get('demo') === '1';

  useEffect(() => {
    const handlePop = () => {
      setScreen(prev => {
        if (prev === 'decorate') return 'shoot';
        if (prev === 'print') return 'shoot';
        if (prev === 'shoot') return 'entrance';
        return prev;
      });
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const goTo = (s: Screen) => {
    history.pushState(null, '', window.location.pathname + window.location.search);
    setScreen(s);
  };

  const resetShots = () => {
    shots.forEach(b => b.close());
    setShots([]);
  };

  return (
    <>
      <div className="landscape-warning">
        <p>세로로 돌려 주세요</p>
      </div>

      {screen === 'entrance' && (
        <Entrance
          isDemo={isDemo}
          onEnter={(src) => { setSource(src); goTo('shoot'); }}
        />
      )}
      {screen === 'shoot' && (
        <Shoot
          isDemo={isDemo}
          source={source}
          onDone={(newShots) => {
            resetShots();
            setShots(newShots);
            setOptions(o => ({
              ...o,
              layout: newShots.length === 4 ? '1' : 'both',
            }));
            goTo('print');
          }}
          onBack={() => goTo('entrance')}
        />
      )}
      {screen === 'print' && (
        <Print
          shots={shots}
          onNext={() => goTo('decorate')}
        />
      )}
      {screen === 'decorate' && (
        <Decorate
          shots={shots}
          source={source}
          options={options}
          onOptionsChange={setOptions}
          onReshoot={() => { resetShots(); goTo('shoot'); }}
          onRestart={() => { resetShots(); goTo('entrance'); }}
        />
      )}
    </>
  );
}
