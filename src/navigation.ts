import { useCallback, useEffect, useRef, useState } from 'react';
import type { Screen } from './types';

/**
 * 화면과 브라우저 기록을 맞춘다.
 * 인화와 꾸미기는 기록 한 칸을 함께 써서, 꾸미기에서 뒤로 가면 인화를 건너뛴다.
 * 사용자가 누르지 않았을 때 기록을 새로 쌓으면 Chrome이 뒤로 가기에서 건너뛰므로,
 * 뒤로 가기를 되돌리는 pushState는 확인창의 버튼을 누를 때만 한다.
 */
export function useNavigation(
  needsConfirm: (screen: Screen) => boolean,
  onLeave: (to: Screen) => void,
) {
  const [screen, setScreen] = useState<Screen>('entrance');
  const [asking, setAsking] = useState(false);
  const stack = useRef<Screen[]>(['entrance']); // 지금 보이는 화면까지의 기록
  const at = useRef(0); // 브라우저가 실제로 있는 칸
  const pending = useRef<Screen | null>(null); // 버튼으로 떠나려는 곳
  const allowed = useRef(false);
  const cb = useRef({ needsConfirm, onLeave });
  cb.current = { needsConfirm, onLeave };

  const show = useCallback((s: Screen) => {
    setScreen(s);
  }, []);

  /** 앞으로 한 칸 */
  const push = useCallback((s: Screen) => {
    stack.current = [...stack.current, s];
    at.current = stack.current.length - 1;
    history.pushState({ i: at.current }, '');
    show(s);
  }, [show]);

  /** 같은 칸에서 화면만 교체 */
  const replace = useCallback((s: Screen) => {
    stack.current = [...stack.current.slice(0, -1), s];
    show(s);
  }, [show]);

  const land = useCallback((i: number) => {
    const to = stack.current[i];
    stack.current = stack.current.slice(0, i + 1);
    allowed.current = false;
    cb.current.onLeave(to);
    show(to);
  }, [show]);

  useEffect(() => {
    const old = (history.state as { i?: number } | null)?.i ?? 0;
    // 새로고침하면 입장부터 다시 시작하므로 남은 기록을 처음으로 되감는다
    if (old > 0) history.go(-old);
    else history.replaceState({ i: 0 }, '');

    const onPop = (e: PopStateEvent) => {
      const i = (e.state as { i?: number } | null)?.i ?? 0;
      const top = stack.current.length - 1;
      if (i > top) { history.go(top - i); return; } // 앞으로 가기는 쓰지 않는다
      at.current = i;
      if (i === top) return;
      if (allowed.current || !cb.current.needsConfirm(stack.current[top])) land(i);
      else {
        pending.current = null;
        setAsking(true);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [land]);

  /** 버튼으로 이전 화면에 가기. 사진이 있으면 먼저 묻는다. */
  const leaveTo = useCallback((to: Screen, confirmed = false) => {
    if (!confirmed && cb.current.needsConfirm(stack.current[stack.current.length - 1])) {
      pending.current = to;
      setAsking(true);
      return;
    }
    const i = stack.current.lastIndexOf(to);
    if (i < 0) { // 올린 사진에서 "다시 찍기": 기록에 촬영 화면이 없다
      cb.current.onLeave(to);
      replace(to);
    } else if (i === at.current) land(i);
    else {
      allowed.current = true;
      history.go(i - at.current);
    }
  }, [land, replace]);

  const answer = useCallback((yes: boolean) => {
    setAsking(false);
    const to = pending.current;
    pending.current = null;
    if (yes) {
      if (to) leaveTo(to, true);
      else land(at.current);
      return;
    }
    while (at.current < stack.current.length - 1) {
      at.current++;
      history.pushState({ i: at.current }, '');
    }
  }, [land, leaveTo]);

  return { screen, push, replace, leaveTo, asking, answer };
}
