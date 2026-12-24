// 배경지 8종 x 프레임 4종 저장본을 한 장에 모아 눈으로 확인한다.
// 사용법: npm run dev 를 켠 뒤 `node e2e/contact-sheet.mjs <주소> <저장할 폴더>`
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [base = 'http://localhost:5173', out = 'e2e/output'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message));
await page.goto(base);
const files = await page.evaluate(async () => {
  const { renderComposite, loadStripFonts } = await import('/src/compose/render.ts');
  const { papers } = await import('/src/data/papers.ts');
  const { frames } = await import('/src/data/frames.ts');
  const shots = [];
  for (let i = 0; i < 8; i++) {
    const c = document.createElement('canvas');
    c.width = 1120; c.height = 896;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 1120, 896);
    g.addColorStop(0, `hsl(${i * 45},45%,72%)`); g.addColorStop(1, `hsl(${i * 45 + 60},40%,38%)`);
    x.fillStyle = g; x.fillRect(0, 0, 1120, 896);
    x.fillStyle = '#f2d2b8'; x.beginPath(); x.arc(560, 430, 210, 0, 7); x.fill();
    x.fillStyle = '#443'; x.font = '200px serif'; x.textAlign = 'center'; x.fillText(String(i + 1), 560, 500);
    shots.push(await createImageBitmap(c));
  }
  const base = { paperId: 'nordic', frameId: 'classic-white', ratio: '9:16', layout: 'both', isBW: true, message: 'Merry Christmas', memo: '2026.12.24', rotation: 0 };
  await loadStripFonts('메리크리스마스우리모두행복하자사랑해요', '스무글자까지쓸수있는메모입니다정말로요');
  const big = document.createElement('canvas');
  const sheet = (cols, rows, w, h, list) => {
    const s = document.createElement('canvas');
    s.width = cols * w; s.height = rows * h;
    const x = s.getContext('2d'); x.imageSmoothingQuality = 'high';
    const times = [];
    list.forEach((o, i) => {
      const t = performance.now();
      renderComposite(big, shots, { ...base, ...o }, 2);
      times.push(Math.round(performance.now() - t));
      const k = Math.min(w / big.width, h / big.height) * 0.97;
      x.drawImage(big, (i % cols) * w, Math.floor(i / cols) * h, big.width * k, big.height * k);
    });
    return [s.toDataURL('image/jpeg', 0.9), times];
  };
  const combos = frames.flatMap((f) => papers.map((p) => ({ paperId: p.id, frameId: f.id })));
  const variants = ['9:16', '4:5'].flatMap((ratio) => ['1', '2', 'both'].map((layout, i) => ({ ratio, layout, isBW: i !== 1, frameId: frames[i + 1].id, paperId: papers[(i * 3 + 1) % 8].id,
    message: ['Wishing you all joy!!', '메리크리스마스우리모두행복하자사랑해요', ''][i].slice(0, 20), memo: ['', '스무글자까지쓸수있는메모입니다정말로요', '2026.12.24'][i].slice(0, 20) })));
  return { all: sheet(8, 4, 270, 480, combos), variants: sheet(3, 2, 540, 960, variants) };
});
for (const [name, [url, times]] of Object.entries(files)) {
  writeFileSync(`${out}/${name}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
  console.log(name, 'render ms:', times.join(' '));
}
await browser.close();
