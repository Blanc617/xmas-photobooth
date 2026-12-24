# 크리스마스 포토부스 — 개발 진행 현황

마지막 업데이트: 2026-12-24

## 링크

- GitHub: https://github.com/Blanc617/xmas-photobooth
- Vercel: master 푸시 → 자동 배포

---

## 완료

### 1단계: 프로젝트 생성, 화면 이동과 상태, 데모 모드 ✅

- Vite + React + TypeScript 셋업
- 폰트 설치: Pinyon Script, Gowun Batang, Nanum Pen Script
- 디자인 시스템 CSS 변수 (와인/그린/네이비/크림/골드)
- 화면 4개 스텁: Entrance / Shoot / Print / Decorate
- 전체 상태 App.tsx: screen, shots, source, options
- 데모 모드: URL에 `?demo=1`
- `compose/layout.ts` 좌표 계산 구현
- 단위 테스트 8개 통과 (vitest)
- index.html: lang=ko, OG 태그, noindex, viewport-fit=cover

### 2단계: Canvas 합성 — 사진줄 · 프레임 4종 · 배경지 8종 ✅

- [x] `compose/strip.ts` — 사진줄 그리기 (500×1628, 사진 4장, 하단 문구/메모)
- [x] `compose/papers.ts` — 배경지 8종 패턴 (CSS/Canvas로 직접 제작)
- [x] `compose/frames.ts` — 프레임 4종 테두리와 장식
- [x] `compose/render.ts` — 전체 합성 (배경 → 사진줄 배치 → 흑백 변환)
- [x] 미리보기(소)/저장본(대) 같은 함수, 배경지 캐시
- 확인용 모음 이미지: `node e2e/contact-sheet.mjs <개발 서버 주소> <폴더>`

### 3단계: 카메라와 8컷 자동 촬영 ✅

- [x] `camera/index.ts` — getUserMedia, 시작/종료
- [x] `Shoot.tsx` — 카메라 미리보기, 포즈 카드, 카운트다운, 플래시, 썸네일 8칸
- [x] Wake Lock, 앱 전환 시 카메라 복구
- 포즈 일러스트 8종(`data/poseArt.ts`)과 효과음(`audio/index.ts`)은 촬영 화면과 데모 모드에 필요해 이때 함께 만듦

---

## 남은 작업

### 4단계: 꾸미기 화면

- [ ] `Decorate.tsx` — 배경지/프레임/비율/구성/흑백 선택 UI
- [ ] 미리보기 캔버스 실시간 반영
- [ ] 키보드 올라와도 저장 버튼 가리지 않기

### 5단계: 갤러리 저장, 사진 올리기

- [ ] `save/index.ts` — iOS share / 갤럭시 download / 실패 시 길게 눌러 저장
- [ ] 사진 올리기 — 4장/8장 검증, EXIF 회전 처리
- [ ] 300ms 디바운스 저장본 미리 생성

### 6단계: 입장·인화 연출, 포즈 일러스트, 효과음

- [ ] `Entrance.tsx` — 포토부스 SVG/CSS 외관, 커튼 열리는 애니메이션
- [ ] `Print.tsx` — 사진줄 내려오는 애니메이션 (~4초)
- [ ] 포즈 일러스트 8종 SVG (선 일러스트)
- [ ] `audio/index.ts` — Web Audio 효과음 4종 (커튼/카운트다운/셔터/인화)

### 7단계: 오류 처리, 뒤로 가기, 배포 준비

- [ ] 카메라 권한 거부 / 앱 내 브라우저 / HTTPS 없음 오류 화면
- [ ] 뒤로 가기 확인 다이얼로그 ("찍은 사진이 사라져요")
- [ ] `og-image.jpg` (1200×630), `apple-touch-icon.png`
- [ ] OG image URL — 배포 주소 확정 후 교체 필요
- [ ] README 작성

### 8단계: 전체 점검

- [ ] Playwright — 가짜 카메라로 입장~저장 E2E 테스트
- [ ] 배경지 8종 × 프레임 4종 시각 확인 이미지
- [ ] 완료 조건 체크리스트 전체 확인

---

## 폰에서 확인 필요 (배포 후)

- [ ] 아이폰 Safari: 8컷 촬영 → "이미지 저장"으로 사진 앱에 저장
- [ ] 갤럭시 Chrome/삼성 인터넷: 촬영 → 갤러리에 저장
- [ ] 촬영 중 다른 앱 갔다가 돌아와도 이어서 촬영
- [ ] 저장된 사진 좌우 방향, 선명도, 글자 확인
