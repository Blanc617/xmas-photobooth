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

/* ---------- 새 4종 ---------- */

function drawSnowman(ctx: Ctx, x: number, y: number, s: number) {
  // y is the bottom center of the snowman
  const bodyR = s * 0.38;
  const headR = s * 0.26;
  const headY = y - bodyR * 2 - headR * 0.85;

  // shadow
  ctx.fillStyle = 'rgba(60,110,150,.18)';
  ctx.beginPath(); ctx.ellipse(x, y + 2, bodyR * 0.9, bodyR * 0.28, 0, 0, Math.PI * 2); ctx.fill();

  // body
  ctx.fillStyle = '#f8f4ee'; ctx.strokeStyle = '#b8d4e4'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y - bodyR, bodyR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // head
  ctx.beginPath(); ctx.arc(x, headY, headR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // hat brim
  ctx.fillStyle = '#2a3a50';
  ctx.fillRect(x - headR * 0.72, headY - headR * 1.52, headR * 1.44, headR * 0.38);
  // hat body
  ctx.fillRect(x - headR * 0.48, headY - headR * 2.1, headR * 0.96, headR * 0.62);
  // hat band
  ctx.fillStyle = '#c8102e';
  ctx.fillRect(x - headR * 0.48, headY - headR * 1.75, headR * 0.96, headR * 0.18);

  // scarf
  ctx.strokeStyle = '#c8102e'; ctx.lineWidth = headR * 0.26; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, headY + headR * 0.82, headR, -0.35, Math.PI + 0.35);
  ctx.stroke();
  // scarf tail
  ctx.beginPath();
  ctx.moveTo(x + headR * 0.9, headY + headR * 0.75);
  ctx.lineTo(x + headR * 1.4, headY + headR * 1.5);
  ctx.lineTo(x + headR * 1.0, headY + headR * 1.5);
  ctx.stroke();

  // eyes
  ctx.fillStyle = '#2a3a50';
  for (const dx of [-headR * 0.3, headR * 0.3]) {
    ctx.beginPath(); ctx.arc(x + dx, headY - headR * 0.1, headR * 0.11, 0, Math.PI * 2); ctx.fill();
  }

  // carrot nose
  ctx.fillStyle = '#e06820';
  ctx.beginPath();
  ctx.moveTo(x - headR * 0.04, headY + headR * 0.1);
  ctx.lineTo(x + headR * 0.44, headY + headR * 0.16);
  ctx.lineTo(x - headR * 0.04, headY + headR * 0.26);
  ctx.closePath(); ctx.fill();

  // smile arc
  ctx.strokeStyle = '#2a3a50'; ctx.lineWidth = headR * 0.1; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, headY + headR * 0.22, headR * 0.28, 0.15, Math.PI - 0.15);
  ctx.stroke();

  // buttons
  ctx.fillStyle = '#90b8cc';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(x, y - bodyR * 1.6 + i * bodyR * 0.46, bodyR * 0.08, 0, Math.PI * 2); ctx.fill();
  }

  // stick arms
  ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  const armY = y - bodyR * 1.3;
  for (const sx of [-1, 1] as const) {
    ctx.beginPath();
    ctx.moveTo(x + sx * bodyR * 0.9, armY);
    ctx.lineTo(x + sx * bodyR * 1.65, armY - bodyR * 0.28);
    ctx.moveTo(x + sx * bodyR * 1.3, armY - bodyR * 0.1);
    ctx.lineTo(x + sx * bodyR * 1.65, armY - bodyR * 0.52);
    ctx.stroke();
  }
}

const snowmanPaper: Draw = (ctx, h) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#7ab8d8'); sky.addColorStop(1, '#c4e0f0');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, h);

  const rnd = seeded(2024);
  // soft snow dots
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.25 + rnd() * 0.4})`;
    ctx.beginPath();
    ctx.arc(rnd() * W, rnd() * h, 1.5 + rnd() * 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const cols = 3;
  const cw = W / cols;
  const ch = cw * 1.5;
  for (let r = -1; r * ch < h + ch; r++) {
    for (let c = 0; c < cols; c++) {
      const offset = mod(r, 2) ? cw * 0.5 : 0;
      const x = (c + 0.5) * cw + offset;
      const y = r * ch + ch * 0.82;
      drawSnowman(ctx, x, y, cw * 0.37);
    }
  }
};

function drawXmasTree(ctx: Ctx, x: number, y: number, s: number, rnd: () => number) {
  // y = bottom of trunk
  // trunk
  ctx.fillStyle = '#5a3010';
  ctx.fillRect(x - s * 0.09, y - s * 0.28, s * 0.18, s * 0.28);

  // 3 triangle layers (bottom to top)
  const layers: [number, number, number][] = [
    [y - s * 0.22, s * 0.5, s * 0.52],  // [tipY, halfWidth, height]
    [y - s * 0.52, s * 0.4, s * 0.44],
    [y - s * 0.8, s * 0.3, s * 0.36],
  ];
  for (const [tipY, hw, lh] of layers) {
    ctx.fillStyle = rnd() > 0.5 ? '#1e5c38' : '#276644';
    ctx.beginPath();
    ctx.moveTo(x, tipY);
    ctx.lineTo(x + hw, tipY + lh);
    ctx.lineTo(x - hw, tipY + lh);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(80,180,110,.25)'; ctx.lineWidth = 2;
    ctx.stroke();
  }

  // star at top
  ctx.fillStyle = '#ffd84a';
  ctx.beginPath(); starPath(ctx, x, y - s * 1.12, s * 0.14, 0.42); ctx.fill();
  // star glow
  const sg = ctx.createRadialGradient(x, y - s * 1.12, 0, x, y - s * 1.12, s * 0.4);
  sg.addColorStop(0, 'rgba(255,216,74,.4)'); sg.addColorStop(1, 'rgba(255,216,74,0)');
  ctx.fillStyle = sg; ctx.fillRect(x - s * 0.4, y - s * 1.52, s * 0.8, s * 0.8);

  // ornaments
  const oc = ['#e84040', '#4ca8e8', '#f5c842', '#50c878', '#e87070'];
  for (let i = 0; i < 8; i++) {
    const angle = rnd() * Math.PI * 2;
    const dist = s * (0.1 + rnd() * 0.38);
    const ox = x + Math.cos(angle) * dist * 0.72;
    const oy = y - s * 0.52 + Math.sin(angle) * dist * 0.5;
    const oc2 = oc[Math.floor(rnd() * oc.length)];
    ctx.fillStyle = oc2;
    ctx.beginPath(); ctx.arc(ox, oy, s * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.arc(ox - s * 0.022, oy - s * 0.022, s * 0.026, 0, Math.PI * 2); ctx.fill();
  }

  // fairy lights
  const lc = ['#ffd84a', '#e84040', '#4ca8e8', '#50c878'];
  for (let i = 0; i < 7; i++) {
    const lx = x + (rnd() - 0.5) * s * 0.9;
    const ly = y - s * 0.1 - rnd() * s * 0.85;
    const col = lc[Math.floor(rnd() * lc.length)];
    const gr = ctx.createRadialGradient(lx, ly, 0, lx, ly, s * 0.14);
    gr.addColorStop(0, col + 'cc'); gr.addColorStop(1, col + '00');
    ctx.fillStyle = gr; ctx.fillRect(lx - s * 0.14, ly - s * 0.14, s * 0.28, s * 0.28);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(lx, ly, s * 0.045, 0, Math.PI * 2); ctx.fill();
  }
}

const xmasTreePaper: Draw = (ctx, h) => {
  ctx.fillStyle = '#101a12'; ctx.fillRect(0, 0, W, h);
  const rnd = seeded(88);
  // subtle forest texture
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = `rgba(50,120,70,${0.05 + rnd() * 0.1})`;
    ctx.beginPath(); ctx.arc(rnd() * W, rnd() * h, 2 + rnd() * 10, 0, Math.PI * 2); ctx.fill();
  }
  const cols = 3;
  const cw = W / cols;
  const ch = cw * 1.4;
  for (let r = -1; r * ch < h + ch; r++) {
    for (let c = 0; c < cols; c++) {
      const offset = mod(r, 2) ? cw * 0.5 : 0;
      const x = (c + 0.5) * cw + offset;
      const y = r * ch + ch * 0.82;
      drawXmasTree(ctx, x, y, cw * 0.4, rnd);
    }
  }
};

const starryNight: Draw = (ctx, h) => {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#060418'); bg.addColorStop(1, '#14103a');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, h);

  const rnd = seeded(999);
  // nebula blobs
  for (let i = 0; i < 20; i++) {
    const nx = rnd() * W, ny = rnd() * h, nr = 150 + rnd() * 320;
    const hue = rnd() > 0.5 ? '110,70,200' : '50,70,180';
    const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr);
    g.addColorStop(0, `rgba(${hue},.1)`); g.addColorStop(1, `rgba(${hue},0)`);
    ctx.fillStyle = g; ctx.fillRect(nx - nr, ny - nr, nr * 2, nr * 2);
  }

  // tiny star dots
  for (let i = 0; i < 320; i++) {
    const sx = rnd() * W, sy = rnd() * h, sr = 0.8 + rnd() * 2.2;
    ctx.fillStyle = `rgba(225,220,255,${0.4 + rnd() * 0.6})`;
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }

  // big star shapes with glow
  const bigCount = Math.round(h / 170);
  for (let i = 0; i < bigCount; i++) {
    const sx = rnd() * W, sy = rnd() * h, sr = 10 + rnd() * 22;
    const warm = rnd() > 0.55;
    const col = warm ? '#ffe090' : '#b0ccff';
    const glowCol = warm ? 'rgba(255,210,100,' : 'rgba(140,170,255,';
    const gr = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 4);
    gr.addColorStop(0, `${glowCol}0.35)`); gr.addColorStop(1, `${glowCol}0)`);
    ctx.fillStyle = gr; ctx.fillRect(sx - sr * 4, sy - sr * 4, sr * 8, sr * 8);

    ctx.fillStyle = col;
    ctx.beginPath(); starPath(ctx, sx, sy, sr, 0.4); ctx.fill();

    // shimmer cross
    ctx.strokeStyle = warm ? 'rgba(255,210,100,0.3)' : 'rgba(140,170,255,0.3)';
    ctx.lineWidth = sr * 0.07; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx - sr * 2.5, sy); ctx.lineTo(sx + sr * 2.5, sy);
    ctx.moveTo(sx, sy - sr * 2.5); ctx.lineTo(sx, sy + sr * 2.5);
    ctx.stroke();
  }

  // crescent moon
  const mx = W * 0.76, my = h * 0.1, mr = 82;
  ctx.fillStyle = '#ffe48a';
  ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#060418';
  ctx.beginPath(); ctx.arc(mx + mr * 0.38, my - mr * 0.06, mr * 0.82, 0, Math.PI * 2); ctx.fill();
  const mg = ctx.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 2.8);
  mg.addColorStop(0, 'rgba(255,225,100,.22)'); mg.addColorStop(1, 'rgba(255,225,100,0)');
  ctx.fillStyle = mg; ctx.fillRect(mx - mr * 3, my - mr * 3, mr * 6, mr * 6);
};

function drawGiftBox(ctx: Ctx, x: number, y: number, s: number, boxColor: string, ribbonColor: string) {
  // y = vertical center of the box
  const hw = s * 0.44, hh = s * 0.38;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,.1)';
  ctx.fillRect(x - hw + 5, y - hh + 5, hw * 2, hh * 2);
  // box body
  ctx.fillStyle = boxColor;
  ctx.fillRect(x - hw, y - hh, hw * 2, hh * 2);
  // subtle shade on box right
  const shade = ctx.createLinearGradient(x, y, x + hw, y);
  shade.addColorStop(0.6, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,0,0,.18)');
  ctx.fillStyle = shade; ctx.fillRect(x - hw, y - hh, hw * 2, hh * 2);
  // box lid
  ctx.fillStyle = ribbonColor;
  ctx.fillRect(x - hw, y - hh, hw * 2, hh * 0.3);
  // vertical ribbon strip
  ctx.fillStyle = ribbonColor;
  ctx.fillRect(x - s * 0.08, y - hh, s * 0.16, hh * 2);
  // box outline
  ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 2;
  ctx.strokeRect(x - hw, y - hh, hw * 2, hh * 2);

  // bow loops
  const bowY = y - hh;
  for (const sx of [-1, 1] as const) {
    ctx.save();
    ctx.translate(x + sx * s * 0.2, bowY - s * 0.08);
    ctx.rotate(sx * 0.45);
    ctx.fillStyle = ribbonColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.19, s * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.32)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.04, -s * 0.03, s * 0.08, s * 0.04, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // center knot
  ctx.fillStyle = ribbonColor;
  ctx.beginPath(); ctx.arc(x, bowY - s * 0.06, s * 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.4)';
  ctx.beginPath(); ctx.arc(x - s * 0.03, bowY - s * 0.09, s * 0.04, 0, Math.PI * 2); ctx.fill();
}

const giftPaper: Draw = (ctx, h) => {
  ctx.fillStyle = '#f5e8d8'; ctx.fillRect(0, 0, W, h);
  const rnd = seeded(42);
  // warm texture
  for (let i = 0; i < 220; i++) {
    ctx.fillStyle = `rgba(170,130,90,${0.05 + rnd() * 0.08})`;
    ctx.beginPath(); ctx.arc(rnd() * W, rnd() * h, 1.5 + rnd() * 4.5, 0, Math.PI * 2); ctx.fill();
  }
  const palette: [string, string][] = [
    ['#c8102e', '#fff0e8'], ['#1f4a39', '#d9ae5f'],
    ['#d9ae5f', '#7e1620'], ['#4a1a60', '#f8c8f0'],
    ['#1a3a6a', '#a0d0ff'], ['#8b1a1a', '#ffe0a0'],
  ];
  const cols = 3;
  const cw = W / cols;
  const ch = cw * 1.3;
  for (let r = -1; r * ch < h + ch; r++) {
    for (let c = 0; c < cols; c++) {
      const offset = mod(r, 2) ? cw * 0.5 : 0;
      const x = (c + 0.5) * cw + offset;
      const y = r * ch + ch * 0.55;
      const ci = mod(c + r * 2, palette.length);
      const scale = cw * 0.36 * (0.85 + rnd() * 0.3);
      drawGiftBox(ctx, x, y, scale, palette[ci][0], palette[ci][1]);
    }
  }
};

const drawers: Record<string, Draw> = {
  nordic,
  'snowy-night': snowyNight,
  'bulb-garland': bulbGarland,
  gingerbread,
  snowman: snowmanPaper,
  'xmas-tree': xmasTreePaper,
  'starry-night': starryNight,
  gift: giftPaper,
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
