import { useEffect } from 'react';

/**
 * 키보드가 올라오면 실제로 보이는 높이에 화면을 맞춘다.
 * iOS는 키보드가 떠도 dvh가 줄지 않아 visualViewport를 직접 읽어야 한다.
 */
export function useViewport() {
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const root = document.documentElement;
    const sync = () => {
      const el = document.activeElement;
      const typing = el instanceof HTMLInputElement && el.type === 'text';
      if (typing && vv.scale < 1.05) {
        root.style.setProperty('--vh', `${vv.height}px`);
        root.style.setProperty('--vtop', `${vv.offsetTop}px`);
      } else {
        root.style.removeProperty('--vh');
        root.style.removeProperty('--vtop');
      }
      const small = typing && vv.height < 560;
      root.classList.toggle('typing', small);
      if (small) el.scrollIntoView({ block: 'nearest' });
    };
    const later = () => setTimeout(sync, 50);
    vv.addEventListener('resize', sync);
    vv.addEventListener('scroll', sync);
    document.addEventListener('focusin', later);
    document.addEventListener('focusout', later);
    return () => {
      vv.removeEventListener('resize', sync);
      vv.removeEventListener('scroll', sync);
      document.removeEventListener('focusin', later);
      document.removeEventListener('focusout', later);
    };
  }, []);
}
