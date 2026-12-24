import { PHOTO_GAP, PHOTO_H, PHOTO_X, PHOTO_Y, STRIP_H, STRIP_W } from './layout';
import { snowflakePath, starPath, type Ctx } from './util';

interface FrameStyle {
  text: string;
  memo: string;
  edge: string;
  draw: (ctx: Ctx) => void;
}

function fill(ctx: Ctx, from: string, to: string) {
  const g = ctx.createLinearGradient(0, 0, STRIP_W, STRIP_H);
  g.addColorStop(0, from);
  g.addColorStop(1, to);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STRIP_W, STRIP_H);
}

const styles: Record<string, FrameStyle> = {
  'classic-white': {
    text: '#7E1620', memo: '#7E1620', edge: 'rgba(255,255,255,.95)',
    draw: (ctx) => fill(ctx, '#fffefb', '#f7f2e9'),
  },
  'film-black': {
    text: '#F6ECD9', memo: '#F6ECD9', edge: 'rgba(246,236,217,.5)',
    draw: (ctx) => {
      fill(ctx, '#1b1918', '#0f0e0e');
      ctx.fillStyle = 'rgba(246,236,217,.88)';
      ctx.beginPath();
      const n = 38;
      for (let i = 0; i < n; i++) {
        const y = (i + 0.5) * (STRIP_H / n) - 11;
        for (const x of [9, STRIP_W - 9 - 14]) ctx.roundRect(x, y, 14, 22, 4);
      }
      ctx.fill();
    },
  },
  'santa-red': {
    text: '#F6ECD9', memo: '#F6ECD9', edge: 'rgba(255,226,214,.7)',
    draw: (ctx) => {
      fill(ctx, '#b3202e', '#8f1522');
      ctx.strokeStyle = '#F6ECD9';
      ctx.lineCap = 'round';
      for (const x of [17, STRIP_W - 17]) {
        for (const [y, r] of [[17, 11], [STRIP_H - 25, 14]]) {
          const cx = r > 11 ? (x < 50 ? 25 : STRIP_W - 25) : x;
          ctx.lineWidth = 2;
          ctx.beginPath();
          snowflakePath(ctx, cx, y, r, Math.PI / 6);
          ctx.stroke();
        }
      }
    },
  },
  'tree-green': {
    text: '#F6ECD9', memo: '#F6ECD9', edge: 'rgba(233,214,160,.65)',
    draw: (ctx) => {
      fill(ctx, '#245340', '#173a2c');
      ctx.strokeStyle = '#D9AE5F';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 14, STRIP_W - 28, STRIP_H - 28);
      ctx.fillStyle = '#D9AE5F';
      ctx.beginPath();
      for (let i = 1; i < 4; i++) {
        const y = PHOTO_Y + i * (PHOTO_H + PHOTO_GAP) - PHOTO_GAP / 2;
        for (const dx of [-26, 0, 26]) starPath(ctx, STRIP_W / 2 + dx, y, dx ? 5 : 8);
      }
      ctx.fill();
      for (const x of [14, STRIP_W - 14]) {
        for (const y of [14, STRIP_H - 14]) {
          ctx.fillStyle = '#1f4a39';
          ctx.fillRect(x - 12, y - 12, 24, 24);
          ctx.fillStyle = '#D9AE5F';
          ctx.beginPath();
          starPath(ctx, x, y, Math.min(11, PHOTO_X / 2));
          ctx.fill();
        }
      }
    },
  },
};

export function frameStyle(frameId: string): FrameStyle {
  return styles[frameId] ?? styles['classic-white'];
}
