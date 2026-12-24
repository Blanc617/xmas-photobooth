import { useSyncExternalStore } from 'react';
import { isMuted, setMuted, subscribeMuted } from '../audio';

export default function SoundToggle() {
  const muted = useSyncExternalStore(subscribeMuted, isMuted);
  return (
    <button
      type="button" className="sound-toggle" aria-pressed={!muted}
      aria-label={muted ? '효과음 켜기' : '효과음 끄기'} onClick={() => setMuted(!muted)}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" />
        {muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4.2 4.2 0 010 6M18 6.5a8 8 0 010 11" />}
      </svg>
    </button>
  );
}
