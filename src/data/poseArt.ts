/**
 * 포즈 일러스트. 화면(SVG)과 데모 촬영(Canvas)이 같은 그림을 쓰도록 문자열로 만든다.
 * 좌표는 200 x 160.
 */
const INK = '#3A1A17';
const SKIN = '#FCEBD6';

type Eyes = 'dot' | 'up' | 'closed' | 'wink' | 'happy';
type Mouth = 'smile' | 'big' | 'open' | 'blow' | 'none';

const line = (d: string, w = 2.6, color = INK) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const tube = (d: string, w: number, color: string) => line(d, w + 5, INK) + line(d, w, color);

function head(eyes: Eyes, mouth: Mouth, tilt = 0, nose = '') {
  const e = {
    dot: '<circle cx="90" cy="64" r="2.6"/><circle cx="110" cy="64" r="2.6"/>',
    up: '<circle cx="90" cy="58" r="2.9"/><circle cx="110" cy="58" r="2.9"/>' + line('M85 51q5-4 9-1M106 50q5-3 9 1', 1.8),
    closed: line('M85 64q5 4 10 0M105 64q5 4 10 0', 2.4),
    wink: '<circle cx="90" cy="64" r="2.6"/>' + line('M105 65q5-5 10 0', 2.4),
    happy: line('M85 66q5-7 10 0M105 66q5-7 10 0', 2.4),
  }[eyes];
  const m = {
    smile: line('M93 76q7 6 14 0', 2.4),
    big: `<path d="M90 74h20q-1 12-10 12t-10-12z" fill="#A3202B" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`,
    open: `<ellipse cx="100" cy="78" rx="5" ry="6" fill="#A3202B" stroke="${INK}" stroke-width="2.2"/>`,
    blow: `<circle cx="100" cy="78" r="3" fill="#A3202B" stroke="${INK}" stroke-width="2"/>`,
    none: '',
  }[mouth];
  return `<g transform="rotate(${tilt} 100 90)">
    <path d="M70 66C66 30 134 30 130 66q2 14-4 24H74q-6-10-4-24z" fill="#6B3A2A" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M74 62c0-6 4-10 9-12 12 3 26 2 36-4 5 4 7 10 7 17 0 17-11 29-26 29S74 80 74 62z" fill="${SKIN}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <g fill="${INK}">${e}</g>
    <g fill="#E58A7B" opacity=".55"><ellipse cx="82" cy="74" rx="5" ry="3.2"/><ellipse cx="118" cy="74" rx="5" ry="3.2"/></g>
    ${m}${nose}</g>`;
}

const body = (knit: string, scarf: string) => `
  <path d="M50 164c0-38 18-56 50-56s50 18 50 56z" fill="${knit}" stroke="${INK}" stroke-width="2.6"/>
  ${line('M66 146l6 6 6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6 6-6', 2.2, '#F6ECD9')}
  <path d="M76 98q24 14 48 0l3 13q-27 15-54 0z" fill="${scarf}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;

/** 손가락을 편 손. 기본은 손가락이 위쪽 */
function palm(x: number, y: number, turn: number, flip = 1, size = 1) {
  const f = 'M-6-4L-10-15M-1.5-6L-3-19M3.5-6L4-18M7-3L10-13M-7 3L-14-3';
  return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${flip * size} ${size})">
    ${line(f, 7.6)}<circle r="9.6" fill="${INK}"/>${line(f, 3.8, SKIN)}<circle r="7.6" fill="${SKIN}"/></g>`;
}
const fist = (x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="8.5" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>`;

function flake(x: number, y: number, r: number) {
  let d = '';
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3 + 0.2;
    const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
    d += `M${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)}L${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
  }
  return line(d, 2.2, '#6E93B8');
}

const R = '#A3202B';
const G = '#2F6A50';
const B = '#33507D';
const Y = '#D9AE5F';
const both = (left: string, w: number, color: string) =>
  tube(left, w, color) + `<g transform="matrix(-1 0 0 1 200 0)">${tube(left, w, color)}</g>`;

const art: Record<number, () => string> = {
  1: () => flake(30, 28, 8) + flake(64, 16, 5) + flake(150, 22, 7) + flake(178, 52, 5) + flake(16, 66, 4)
    + body(R, Y) + head('up', 'open', -9) + both('M60 130L34 138L30 112', 13, R)
    + palm(29, 98, -14) + palm(171, 98, 14, -1),
  2: () => body(G, Y) + head('happy', 'smile', -6)
    + tube('M58 130L62 148', 13, G)
    + tube('M142 130L154 84', 13, G)
    + line('M154 84L144 36M154 84L168 40', 10) + line('M154 84L144 36M154 84L168 40', 4.5, SKIN)
    + `<circle cx="154" cy="84" r="12" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>`
    + line('M140 148l-6-10M168 148l6-10', 2, Y),
  3: () => body(B, Y) + head('closed', 'none', 0)
    + both('M58 136L62 118L84 96', 13, B)
    + `<path d="M100 74c-10 0-17 7-17 16 0 7 6 11 17 11s17-4 17-11c0-9-7-16-17-16z" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>`
    + line('M100 75v25M90 80l-3 8M110 80l3 8', 2)
    + line('M128 62q9-7 17 0t17 0M133 76q8-6 15 0t15 0M126 48q7-6 13 0t13 0', 2.6, '#8FB0CC'),
  4: () => body(R, G) + head('happy', 'big', 0)
    + tube('M58 128L62 110L80 100', 13, R) + tube('M142 128L138 110L120 100', 13, R)
    + `<path d="M100 118C85 104 89 88 100 97c11-9 15 7 0 21z" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`
    + `<path d="M100 118C85 104 89 88 100 97c11-9 15 7 0 21z" fill="#C93A44" stroke="${SKIN}" stroke-width="5" stroke-linejoin="round"/>`
    + fist(80, 100) + fist(120, 100),
  5: () => body(B, R) + head('happy', 'smile', 0)
    + tube('M58 130L60 110L78 94', 13, B) + line('M78 94L80 70', 9) + line('M78 94L80 70', 4, SKIN) + fist(82, 92)
    + tube('M142 130L140 110L122 94', 13, B) + line('M122 94L120 70', 9) + line('M122 94L120 70', 4, SKIN) + fist(118, 92),
  6: () => body('#EFE1C6', R) + head('happy', 'smile', 0)
    + both('M56 152L52 122L70 100', 13, '#EFE1C6') + palm(69, 90, -14, 1, 1.05) + palm(131, 90, 14, -1, 1.05)
    + line('M36 58l3 6 6 1-5 4 2 7-6-4-6 4 2-7-5-4 6-1zM164 58l3 6 6 1-5 4 2 7-6-4-6 4 2-7-5-4 6-1z', 2, Y),
  7: () => body(R, B) + head('happy', 'big', 5)
    + tube('M58 130L56 148', 13, R)
    + tube('M142 130L158 96', 13, R)
    + `<rect x="146" y="68" width="24" height="22" rx="5" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>`
    + tube('M146 74L140 50', 11, SKIN)
    + line('M150 68v20M157 66v22M163 68v20', 1.8)
    + line('M172 42l5-9M182 56l9-3M174 68l9 3', 2.2, Y),
  8: () => body(B, R) + head('happy', 'big', 0) + both('M56 138L58 150L80 136', 13, B)
    + `<path d="M100 150C74 134 78 112 91 112c6 0 9 5 9 9 0-4 3-9 9-9 13 0 17 22-9 38z" fill="none" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/>
       <path d="M100 150C74 134 78 112 91 112c6 0 9 5 9 9 0-4 3-9 9-9 13 0 17 22-9 38z" fill="#C93A44" stroke="${SKIN}" stroke-width="7" stroke-linejoin="round"/>`
    + line('M34 44c-7-5-6-11-2-11 2 0 2 2 2 3 0-1 0-3 2-3 4 0 5 6-2 11zM166 34c-7-5-6-11-2-11 2 0 2 2 2 3 0-1 0-3 2-3 4 0 5 6-2 11z', 2.4, R),
};

export function poseSvg(id: number, size = ''): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160" ${size}>${art[id]()}</svg>`;
}
