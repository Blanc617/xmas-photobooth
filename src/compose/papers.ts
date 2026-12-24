import { canvasSize, type Ratio } from './layout';
import { get2d, makeCanvas, seeded, snowflakePath, starPath, type Ctx } from './util';

const W = 1080;
type Draw = (ctx: Ctx, h: number) => void;

/* ---------- 뜨개 공통 ---------- */

/** V자 코의 한쪽 다리. side: -1 왼쪽, 1 오른쪽 */
function leg(ctx: Ctx, cx: number, y: number, w: number, h: number, side: number) {
  const o = side * w * 0.47;
  ctx.moveTo(cx + side * w * 0.03, y + h * 1.3);
  ctx.bezierCurveTo(cx + side * w * 0.02, y + h * 0.75, cx + o * 0.55, y + h * 0.3, cx + o * 0.95, y + h * 0.02);
  ctx.bezierCurveTo(cx + o * 1.12, y + h * 0.35, cx + o * 0.95, y + h * 0.85, cx + side * w * 0.03, y + h * 1.3);
}

/** 색 도안대로 메리야스 뜨기를 채운다 */
function knit(
  ctx: Ctx, height: number, sw: number, sh: number,
  colorAt: (col: number, row: number) => string,
) {
  const cols = Math.round(W / sw);
  const rows = Math.ceil(height / sh) + 1;
  const groups = new Map<string, [number, number][]>();
  for (let r = -1; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const color = colorAt(c, r);
      const list = groups.get(color);
      if (list) list.push([c, r]);
      else groups.set(color, [[c, r]]);
    }
  }
  for (const [color, cells] of groups) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [c, r] of cells) ctx.rect(c * sw - 0.3, r * sh - 0.3, sw + 0.6, sh + 0.6);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(20,5,5,.38)';
  ctx.fillRect(0, 0, W, height);
  for (const [color, cells] of groups) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [c, r] of cells) {
      leg(ctx, (c + 0.5) * sw, r * sh, sw, sh, -1);
      leg(ctx, (c + 0.5) * sw, r * sh, sw, sh, 1);
    }
    ctx.fill();
  }
  // 실의 윗면은 밝게, 겹치는 쪽은 어둡게
  const strand = (dx: number, dy: number, style: string, width: number) => {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let r = -1; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = (c + 0.5) * sw;
        const y = r * sh;
        for (const s of [-1, 1]) {
          ctx.moveTo(cx + s * sw * (0.38 + dx), y + sh * (0.3 + dy));
          ctx.quadraticCurveTo(cx + s * sw * (0.26 + dx), y + sh * (0.7 + dy), cx + s * sw * (0.1 + dx), y + sh * (1 + dy));
        }
      }
    }
    ctx.stroke();
  };
  ctx.lineCap = 'round';
  strand(0, 0, 'rgba(255,255,255,.17)', sw * 0.09);
  strand(0.06, 0.12, 'rgba(0,0,0,.13)', sw * 0.06);
}

/* ---------- 8종 ---------- */

const RED = '#a3202b';
const GREEN = '#24533f';
const CREAM = '#f6ecd9';

const mod = (a: number, n: number) => ((a % n) + n) % n;

function flakeStitch(dx: number, dy: number) {
  const a = Math.max(Math.abs(dx), Math.abs(dy));
  const b = Math.min(Math.abs(dx), Math.abs(dy));
  return (b === 0 && a <= 8) || (a === b && a <= 6) || (a - b === 5 && b <= 2) || (a - b === 2 && b === 1);
}

const TREE = [0, 1, 2, 1, 2, 3, 2, 3, 4, 5, 0, 0];

/** 80코 x 80단이 한 단위인 도안 */
function nordicStitch(c: number, row: number): string {
  const r = mod(row, 80);
  if (r < 21) { // 큰 눈꽃
    const dx = mod(c, 20) - 10;
    if (flakeStitch(dx, r - 10)) return CREAM;
    if (dx === -10 && Math.abs(r - 10) <= 1) return CREAM;
    return RED;
  }
  if (r < 28) return border(c, r - 21, RED, GREEN);
  if (r < 45) { // 나무
    const y = r - 30;
    const dx = mod(c, 16) - 8;
    if (y >= 0 && y < TREE.length && Math.abs(dx) <= TREE[y]) {
      if ((y === 5 && dx === 1) || (y === 8 && dx === -2) || (y === 8 && dx === 3)) return RED;
      return CREAM;
    }
    if (dx === -8 && (y === 2 || y === 7)) return CREAM;
    return GREEN;
  }
  if (r < 52) return border(c, r - 45, GREEN, RED);
  if (r < 61) { // 마름모
    const d = Math.abs(mod(c, 8) - 4) + Math.abs(r - 56);
    return d === 3 || d === 0 ? CREAM : RED;
  }
  if (r < 64) return r === 62 ? CREAM : RED;
  if (r < 73) { // 물결
    const z = Math.abs(mod(c, 8) - 4);
    return r - 66 === z || r - 67 === z ? CREAM : GREEN;
  }
  if (r < 76) return r === 74 ? CREAM : GREEN;
  return RED;
}

function border(c: number, y: number, above: string, below: string) {
  if (y === 0) return above;
  if (y === 1 || y === 5) return CREAM;
  if (y === 6) return below;
  return mod(c + (y === 3 ? 0 : 2), 4) < 2 ? CREAM : y < 3 ? above : below;
}

const nordic: Draw = (ctx, h) => knit(ctx, h, 13.5, 12, nordicStitch);

const wineCable: Draw = (ctx, h) => {
  const base = '#7b1b28';
  knit(ctx, h, 18, 15, (c) => (mod(c, 15) < 1 || mod(c, 15) > 13 ? '#5f121d' : base));
  const pitch = 270;
  const step = 78;
  for (let k = 0; k < 4; k++) {
    const x = pitch * (k + 0.5);
    ctx.fillStyle = '#4b0d17';
    ctx.fillRect(x - 74, 0, 148, h);
    ctx.lineCap = 'round';
    // 두 갈래를 번갈아 얹어 꼬임을 만든다
    for (let i = -2; i * step < h + step; i++) {
      const s = mod(i, 2) ? 1 : -1;
      const y = i * step;
      const path = (off: number) => {
        ctx.beginPath();
        ctx.moveTo(x + s * 38 + off, y - 34);
        ctx.bezierCurveTo(x + s * 38 + off, y + 26, x - s * 38 + off, y + 48, x - s * 38 + off, y + 118);
      };
      ctx.strokeStyle = 'rgba(38,4,10,.55)'; ctx.lineWidth = 66; path(0); ctx.stroke();
      ctx.strokeStyle = '#6d1522'; ctx.lineWidth = 58; path(0); ctx.stroke();
      ctx.strokeStyle = '#8c2331'; ctx.lineWidth = 42; path(-2); ctx.stroke();
      ctx.strokeStyle = '#9d3240'; ctx.lineWidth = 16; path(-7); ctx.stroke();
      // 꼬임 위의 코
      ctx.lineCap = 'butt';
      ctx.setLineDash([3, 10]);
      ctx.strokeStyle = 'rgba(45,5,12,.45)';
      ctx.lineWidth = 15;
      for (const off of [-18, 0, 18]) { path(off); ctx.stroke(); }
      ctx.setLineDash([]);
      ctx.lineCap = 'round';
    }
    // 양옆 골
    for (const sx of [-82, 82]) {
      const g = ctx.createLinearGradient(x + sx - 13, 0, x + sx + 13, 0);
      g.addColorStop(0, 'rgba(35,3,9,.55)');
      g.addColorStop(0.5, 'rgba(255,190,190,.13)');
      g.addColorStop(1, 'rgba(35,3,9,.55)');
      ctx.fillStyle = g;
      ctx.fillRect(x + sx - 13, 0, 26, h);
    }
  }
};

const creamKnit: Draw = (ctx, h) => {
  const sw = 54;
  const sh = 46;
  ctx.fillStyle = '#b89f7a';
  ctx.fillRect(0, 0, W, h);
  for (let r = -1; r * sh < h; r++) {
    for (let c = 0; c < W / sw; c++) {
      const cx = (c + 0.5) * sw;
      const y = r * sh;
      for (const s of [-1, 1]) {
        const g = ctx.createLinearGradient(cx, 0, cx + s * sw * 0.5, 0);
        g.addColorStop(0, '#d9c5a2');
        g.addColorStop(0.45, '#fbf4e5');
        g.addColorStop(1, '#dccaaa');
        ctx.fillStyle = g;
        ctx.beginPath();
        leg(ctx, cx, y, sw, sh, s);
        ctx.fill();
        // 실 가닥
        ctx.strokeStyle = 'rgba(140,112,72,.3)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (const t of [0.35, 0.55, 0.75, 0.95]) {
          ctx.moveTo(cx + s * sw * (0.47 - t * 0.33), y + sh * (t * 0.95));
          ctx.lineTo(cx + s * sw * (0.33 - t * 0.27), y + sh * (t * 0.95 + 0.06));
        }
        ctx.stroke();
      }
    }
  }
};

const snowyNight: Draw = (ctx, h) => {
  ctx.fillStyle = '#16243d';
  ctx.fillRect(0, 0, W, h);
  const rnd = seeded(1224);
  for (let i = 0; i < 26; i++) { // 옅은 눈구름
    const x = rnd() * W, y = rnd() * h, r = 120 + rnd() * 200;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(93,124,170,.16)');
    g.addColorStop(1, 'rgba(93,124,170,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.lineCap = 'round';
  const placed: [number, number, number][] = [];
  const total = Math.round(h / 9);
  for (let i = 0, tries = 0; i < total && tries < 6000; tries++) {
    const big = i < total * 0.16;
    const r = big ? 34 + rnd() * 30 : i < total * 0.45 ? 13 + rnd() * 12 : 2 + rnd() * 5;
    const x = rnd() * W, y = rnd() * h;
    if (placed.some(([a, b, q]) => Math.hypot(Math.min(Math.abs(a - x), W - Math.abs(a - x)), b - y) < q + r + 8)) continue;
    placed.push([x, y, r]);
    i++;
    const turn = rnd();
    const alpha = big ? 0.92 : 0.55 + rnd() * 0.4;
    for (const ox of [-W, 0, W]) { // 좌우 가장자리를 넘는 눈송이는 반대편에서 이어진다
      if (x + ox + r < 0 || x + ox - r > W) continue;
      ctx.beginPath();
      if (r < 10) {
        ctx.fillStyle = `rgba(246,240,228,${alpha})`;
        ctx.arc(x + ox, y, r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = `rgba(246,240,228,${alpha})`;
        ctx.lineWidth = Math.max(1.8, r * 0.085);
        snowflakePath(ctx, x + ox, y, r, turn);
        ctx.stroke();
      }
    }
  }
};

const candyCane: Draw = (ctx, h) => {
  ctx.fillStyle = '#f8efdf';
  ctx.fillRect(0, 0, W, h);
  const p = 180; // 가로 주기. 1080의 약수라 좌우가 이어진다
  const band = (from: number, width: number, style: string) => {
    ctx.fillStyle = style;
    ctx.beginPath();
    for (let x = -h - p; x < W + p; x += p) {
      const a = x - mod(x, p) + from;
      ctx.moveTo(a, h);
      ctx.lineTo(a + width, h);
      ctx.lineTo(a + width + h, 0);
      ctx.lineTo(a + h, 0);
      ctx.closePath();
    }
    ctx.fill();
  };
  band(0, 86, '#a91d2a');
  band(0, 12, '#8a1420');
  band(74, 12, '#8a1420');
  band(26, 16, 'rgba(255,255,255,.2)');
  band(112, 8, '#c23743');
  band(146, 8, '#c23743');
  band(86, 7, 'rgba(120,70,40,.13)');
};

const tartan: Draw = (ctx, h) => {
  ctx.fillStyle = '#1f4a39';
  ctx.fillRect(0, 0, W, h);
  const p = 270;
  const sett: [number, number, string][] = [
    [0, 74, 'rgba(150,26,38,.62)'],
    [32, 10, 'rgba(18,36,28,.6)'],
    [96, 12, 'rgba(12,32,24,.6)'],
    [166, 7, 'rgba(217,174,95,.85)'],
    [184, 34, 'rgba(12,32,24,.55)'],
    [229, 7, 'rgba(217,174,95,.85)'],
  ];
  for (const [at, width, color] of sett) {
    ctx.fillStyle = color;
    for (let x = -p; x < W + p; x += p) ctx.fillRect(x + at, 0, width, h);
    for (let y = -p; y < h + p; y += p) ctx.fillRect(0, y + at, W, width);
  }
  // 능직 결
  ctx.lineWidth = 1.6;
  for (const [off, style] of [[0, 'rgba(255,255,255,.09)'], [3, 'rgba(0,0,0,.16)']] as const) {
    ctx.strokeStyle = style;
    ctx.beginPath();
    for (let x = -h; x < W; x += 6) {
      ctx.moveTo(x + off, h);
      ctx.lineTo(x + off + h, 0);
    }
    ctx.stroke();
  }
};

const BULBS = ['#ffd98a', '#f3b25a', '#fbe7b8', '#e8804f'];

const bulbGarland: Draw = (ctx, h) => {
  ctx.fillStyle = '#143327';
  ctx.fillRect(0, 0, W, h);
  // 전나무 잎결
  const rnd = seeded(77);
  for (const style of ['rgba(48,98,72,.5)', 'rgba(8,26,19,.55)', 'rgba(70,122,88,.28)']) {
    ctx.strokeStyle = style;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < h * 1.5; i++) {
      const x = rnd() * W, y = rnd() * h, a = Math.PI * (0.25 + rnd() * 0.5), l = 14 + rnd() * 20;
      for (const ox of [-W, 0, W]) {
        ctx.moveTo(x + ox, y);
        ctx.lineTo(x + ox + Math.cos(a) * l, y + Math.sin(a) * l);
      }
    }
    ctx.stroke();
  }
  const gap = 150;
  const span = 360;
  const curve = (x: number, row: number) => {
    const t = mod(x + (row % 2 ? span / 2 : 0), span) / span;
    return row * gap + 26 + 4 * 58 * t * (1 - t);
  };
  for (let row = -1; row * gap < h + 60; row++) {
    ctx.strokeStyle = '#0a1a13';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let x = -6; x <= W + 6; x += 6) ctx.lineTo(x, curve(x, row));
    ctx.stroke();
    const n = 15;
    for (let i = -1; i <= n; i++) {
      const x = (i + 0.5) * (W / n);
      const y = curve(x, row) + 2;
      const color = BULBS[mod(mod(i, n) + row, 3) + (mod(mod(i, n) * 7 + row, 5) === 0 ? 1 : 0)];
      const glow = ctx.createRadialGradient(x, y + 20, 2, x, y + 20, 54);
      glow.addColorStop(0, 'rgba(255,205,110,.5)');
      glow.addColorStop(0.4, 'rgba(255,190,90,.17)');
      glow.addColorStop(1, 'rgba(255,180,80,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 54, y - 34, 108, 108);
      ctx.fillStyle = '#0a1a13';
      ctx.fillRect(x - 5, y - 2, 10, 11);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - 6, y + 8);
      ctx.bezierCurveTo(x - 17, y + 20, x - 10, y + 36, x, y + 40);
      ctx.bezierCurveTo(x + 10, y + 36, x + 17, y + 20, x + 6, y + 8);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.beginPath();
      ctx.ellipse(x - 4, y + 20, 2.6, 6, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
};

/** 쿠키 하나: 그림자, 굽는 색, 아이싱 순서 */
function cookie(ctx: Ctx, kind: number, x: number, y: number, turn: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  const shape = (k: number) => {
    ctx.beginPath();
    if (kind === 0) { // 사람
      ctx.arc(0, -46 , 28 * k, 0, Math.PI * 2);
      ctx.closePath();
      ctx.moveTo(-14, -26);
      ctx.bezierCurveTo(-30, -20, -62, -26, -62 * k, -6);
      ctx.bezierCurveTo(-60, 14, -34, 8, -26 * k, 8);
      ctx.bezierCurveTo(-28, 30, -46, 48, -36 * k, 62 * k);
      ctx.bezierCurveTo(-22, 74 * k, -8, 60, 0, 36);
      ctx.bezierCurveTo(8, 60, 22, 74 * k, 36 * k, 62 * k);
      ctx.bezierCurveTo(46, 48, 28, 30, 26 * k, 8);
      ctx.bezierCurveTo(34, 8, 60, 14, 62 * k, -6);
      ctx.bezierCurveTo(62, -26, 30, -20, 14, -26);
    } else if (kind === 1) starPath(ctx, 0, 0, 54 * k, 0.56);
    else if (kind === 2) { // 하트
      ctx.moveTo(0, 44 * k);
      ctx.bezierCurveTo(-70 * k, -4, -40 * k, -58 * k, 0, -22 * k);
      ctx.bezierCurveTo(40 * k, -58 * k, 70 * k, -4, 0, 44 * k);
    } else { // 나무
      ctx.moveTo(0, -60 * k);
      ctx.lineTo(28 * k, -18);
      ctx.lineTo(18, -18);
      ctx.lineTo(44 * k, 26);
      ctx.lineTo(12, 28 * k);
      ctx.lineTo(12, 48 * k);
      ctx.lineTo(-12, 48 * k);
      ctx.lineTo(-12, 28 * k);
      ctx.lineTo(-44 * k, 26);
      ctx.lineTo(-18, -18);
      ctx.lineTo(-28 * k, -18);
      ctx.closePath();
    }
  };
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.save();
  ctx.translate(4, 6);
  shape(1);
  ctx.fillStyle = ctx.strokeStyle = 'rgba(90,48,18,.32)';
  ctx.lineWidth = 10;
  ctx.fill(); ctx.stroke();
  ctx.restore();
  shape(1);
  ctx.fillStyle = ctx.strokeStyle = '#8f5226';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.fillStyle = '#a9662f';
  ctx.fill();
  ctx.strokeStyle = '#fff6e6';
  ctx.fillStyle = '#fff6e6';
  ctx.lineWidth = 4;
  const dot = (dx: number, dy: number, r: number, color = '#fff6e6') => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
  };
  if (kind === 0) {
    dot(-10, -50, 3.6); dot(10, -50, 3.6);
    ctx.beginPath(); ctx.arc(0, -46, 13, 0.35, Math.PI - 0.35); ctx.stroke();
    dot(0, -12, 5, '#a3202b'); dot(0, 6, 5, '#a3202b');
    ctx.beginPath();
    for (const s of [-1, 1]) {
      ctx.moveTo(s * 47, -18); ctx.quadraticCurveTo(s * 43, -8, s * 48, 4);
      ctx.moveTo(s * 40, 50); ctx.quadraticCurveTo(s * 29, 46, s * 21, 52);
    }
    ctx.stroke();
  } else if (kind === 1) {
    ctx.beginPath(); starPath(ctx, 0, 0, 40, 0.56); ctx.stroke();
    dot(0, 0, 6, '#a3202b');
  } else if (kind === 2) {
    shape(0.72); ctx.stroke();
    dot(-12, -8, 4); dot(12, -8, 4); dot(0, 10, 4);
  } else {
    ctx.beginPath();
    ctx.moveTo(-15, -24); ctx.quadraticCurveTo(0, -12, 15, -24);
    ctx.moveTo(-24, 2); ctx.quadraticCurveTo(0, 18, 24, 2);
    ctx.stroke();
    dot(0, -44, 4.5, '#d9ae5f'); dot(-6, -4, 4, '#a3202b'); dot(14, 18, 4, '#a3202b'); dot(-18, 18, 4, '#24533f');
  }
  ctx.restore();
}

const gingerbread: Draw = (ctx, h) => {
  ctx.fillStyle = '#d9ae7a';
  ctx.fillRect(0, 0, W, h);
  const rnd = seeded(31);
  for (let i = 0; i < h * 1.6; i++) { // 반죽 가루
    ctx.fillStyle = i % 2 ? 'rgba(150,95,45,.2)' : 'rgba(255,240,215,.32)';
    ctx.beginPath();
    ctx.arc(rnd() * W, rnd() * h, 1 + rnd() * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const cell = 180;
  for (let r = -1; r * cell < h + cell; r++) {
    for (let c = -1; c <= 6; c++) {
      const col = mod(c, 6);
      const x = (c + (mod(r, 2) ? 1 : 0.5)) * cell;
      const y = r * cell + 90;
      const kind = mod(col + mod(r, 4) * 2 + (mod(r, 2) ? 1 : 0), 4);
      cookie(ctx, kind, x, y, (mod(col * 3 + mod(r, 6) * 5, 7) - 3) * 0.09);
      // 사이사이 아이싱 눈꽃
      ctx.strokeStyle = '#fff6e6';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      snowflakePath(ctx, x + cell / 2, y + 4, 17, 0.3);
      ctx.stroke();
    }
  }
};

const drawers: Record<string, Draw> = {
  nordic,
  'wine-cable': wineCable,
  'cream-knit': creamKnit,
  'snowy-night': snowyNight,
  'candy-cane': candyCane,
  tartan,
  'bulb-garland': bulbGarland,
  gingerbread,
};

/** 기준 좌표(1080 x h)에 배경지를 그린다. 저장본은 ctx를 2배로 키워 같은 함수를 쓴다. */
export function drawPaper(ctx: Ctx, paperId: string, ratio: Ratio) {
  const { w, h } = canvasSize(ratio);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  (drawers[paperId] ?? nordic)(ctx, h);
  ctx.restore();
}

const cache = new Map<string, HTMLCanvasElement>();
const CACHE_MAX = 4; // 한 장이 약 8MB라 폰 메모리를 위해 최근 것만 둔다

/** 미리보기용 1배 배경지 (비율별 캐시) */
export function cachedPaper(paperId: string, ratio: Ratio): HTMLCanvasElement {
  const key = `${paperId}|${ratio}`;
  let canvas = cache.get(key);
  if (canvas) cache.delete(key);
  else {
    const { w, h } = canvasSize(ratio);
    canvas = makeCanvas(w, h);
    drawPaper(get2d(canvas), paperId, ratio);
  }
  cache.set(key, canvas);
  if (cache.size > CACHE_MAX) {
    const [oldest, old] = cache.entries().next().value!;
    cache.delete(oldest);
    old.width = old.height = 0;
  }
  return canvas;
}

const swatches = new Map<string, string>();

/** 선택 목록용 작은 패턴 이미지 주소 */
export function paperSwatch(paperId: string): string {
  let url = swatches.get(paperId);
  if (!url) {
    const c = makeCanvas(168, 168);
    const ctx = get2d(c);
    ctx.scale(168 / 540, 168 / 540);
    drawPaper(ctx, paperId, '4:5');
    url = c.toDataURL('image/jpeg', 0.85);
    swatches.set(paperId, url);
  }
  return url;
}

/** 화면 배경용 뜨개 한 코. 이어 붙여도 이음새가 없다. */
export function knitTile(color: string): string {
  const sw = 26, sh = 22, k = 2;
  const c = makeCanvas(sw * k, sh * k);
  const ctx = get2d(c);
  ctx.scale(k, k);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, sw, sh);
  ctx.fillStyle = 'rgba(0,0,0,.16)';
  ctx.fillRect(0, 0, sw, sh);
  for (const y of [-sh, 0, sh]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const s of [-1, 1]) leg(ctx, sw / 2, y, sw, sh, s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.07)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const s of [-1, 1]) {
      ctx.moveTo(sw / 2 + s * sw * 0.36, y + sh * 0.35);
      ctx.quadraticCurveTo(sw / 2 + s * sw * 0.25, y + sh * 0.75, sw / 2 + s * sw * 0.1, y + sh * 1.05);
    }
    ctx.stroke();
  }
  return c.toDataURL('image/png');
}
