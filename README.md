# 크리스마스 포토부스

폰 브라우저에서 포토부스처럼 사진을 찍고 크리스마스 배경지와 합성해 갤러리에 저장하는 웹앱.

## 로컬 실행

```bash
npm install
npm run dev
```

http://localhost:5173 에서 확인.

## 데모 모드

카메라 없이 테스트하려면 주소 뒤에 `?demo=1`을 붙인다.

```
http://localhost:5173/?demo=1
```

카운트다운이 짧아지고 포즈 일러스트로 8컷이 채워진다.

## Vercel 배포

1. GitHub에 올린다
2. [vercel.com/new](https://vercel.com/new)에서 저장소를 연결한다
3. Framework는 **Vite** 자동 감지, 추가 설정 없이 Deploy

`main` 브랜치에 푸시할 때마다 자동으로 배포된다.

### OG 이미지 URL 교체

배포 주소가 정해지면 `index.html`의 아래 줄을 바꾼다.

```html
<meta property="og:image" content="https://REPLACE_WITH_DEPLOY_URL/og-image.svg" />
```

## 폰에서 확인해야 할 항목

배포 후 실제 기기에서 확인한다.

- [ ] 아이폰 Safari: 8컷 촬영 → "이미지 저장"으로 사진 앱에 저장
- [ ] 갤럭시 Chrome/삼성 인터넷: 촬영 → 갤러리에 저장
- [ ] 촬영 중 다른 앱 갔다가 돌아와도 이어서 촬영
- [ ] 저장된 사진의 좌우 방향, 선명도, 글자 확인

## 기술 스택

- Vite + React + TypeScript
- CSS (no CSS-in-JS)
- Canvas 2D — 배경지·프레임·사진 합성
- Web Audio API — 효과음 직접 합성
- 서버, DB, 로그인 없음. 사진은 브라우저 메모리에서만 처리
