export type Ctx = CanvasRenderingContext2D;

/** 고정 시드 난수. 미리보기와 저장본의 흩어진 무늬가 같아야 한다. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.round(w);
  c.height = Math.round(h);
  return c;
}

export function get2d(c: HTMLCanvasElement, options?: CanvasRenderingContext2DSettings): Ctx {
  const ctx = c.getContext('2d', options);
  if (!ctx) throw new Error('canvas 2d context unavailable');
  return ctx;
}

/** 여섯 갈래 눈송이. 선 색과 굵기는 호출하는 쪽에서 정한다. */
export function snowflakePath(ctx: Ctx, x: number, y: number, r: number, turn = 0) {
  for (let i = 0; i < 6; i++) {
    const a = turn + (i * Math.PI) / 3;
    const at = (d: number, da = 0): [number, number] => [
      x + Math.cos(a + da) * d,
      y + Math.sin(a + da) * d,
    ];
    ctx.moveTo(x, y);
    ctx.lineTo(...at(r));
    ctx.moveTo(...at(r * 0.82, 0.3));
    ctx.lineTo(...at(r * 0.58));
    ctx.lineTo(...at(r * 0.82, -0.3));
  }
}

export function starPath(ctx: Ctx, x: number, y: number, r: number, inner = 0.45, turn = 0) {
  for (let i = 0; i < 10; i++) {
    const d = i % 2 ? r * inner : r;
    const a = turn - Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.closePath();
}
