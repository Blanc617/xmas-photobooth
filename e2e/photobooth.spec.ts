import { test, expect } from '@playwright/test';

test.use({
  launchOptions: {
    args: [
      '--use-fake-device-for-media-stream',
      '--use-fake-ui-for-media-stream',
    ],
  },
});

test('demo mode: entrance → shoot → print → decorate → save button enabled', async ({ page }) => {
  await page.goto('http://localhost:5173/?demo=1');

  // 입장 화면
  await expect(page.locator('.entrance')).toBeVisible();

  // 커튼 열고 들어가기
  await page.click('.entrance-enter');
  await page.waitForSelector('.screen.shoot', { timeout: 3000 });

  // 촬영 시작 버튼이 활성화될 때까지 대기 (데모모드라 카메라 준비 빠름)
  const startBtn = page.locator('button', { hasText: '시작' });
  await expect(startBtn).toBeEnabled({ timeout: 5000 });
  await startBtn.click();

  // 8컷 촬영 완료까지 대기
  await page.waitForSelector('.screen.print', { timeout: 60000 });

  // 인화 화면 → 건너뛰기
  await page.click('.screen.print');
  await page.click('button:has-text("꾸미러 가기")', { timeout: 5000 });

  // 꾸미기 화면
  await expect(page.locator('.screen.decorate')).toBeVisible();

  // 저장 버튼이 활성화될 때까지 대기
  const saveBtn = page.locator('.btn-save');
  await expect(saveBtn).toBeEnabled({ timeout: 15000 });
  await expect(saveBtn).toHaveText('저장하기');
});

test('upload: 4 images → decorate with layout=1', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await expect(page.locator('.entrance')).toBeVisible();

  // 4장 업로드 (1x1 PNG)
  const upload = page.locator('input[type="file"]');
  const files = Array.from({ length: 4 }, (_, i) => ({
    name: `photo${i}.png`,
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64',
    ),
  }));
  await upload.setInputFiles(files);

  await page.waitForSelector('.screen.decorate', { timeout: 10000 });
  // 4장이면 layout '1번 줄' 기본값
  await expect(page.locator('[aria-pressed="true"]').filter({ hasText: '1번 줄' })).toBeVisible({ timeout: 5000 });
});

test('upload: wrong count shows dialog', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  const upload = page.locator('input[type="file"]');
  const oneFile = [{
    name: 'photo.png', mimeType: 'image/png',
    buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'),
  }];
  await upload.setInputFiles(oneFile);
  await expect(page.locator('.dialog')).toBeVisible({ timeout: 3000 });
  await expect(page.locator('.dialog')).toContainText('4장이나 8장');
});
