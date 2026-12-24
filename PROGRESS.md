# 크리스마스 포토부스 — 개발 진행 현황

마지막 업데이트: 2026-12-24

## 링크

- GitHub: https://github.com/Blanc617/xmas-photobooth
- Vercel: master 푸시 → 자동 배포

---

## 지금 상태 (여기서 이어서 작업)

- 작업 브랜치: `claude/photobooth-steps-2-8` (아직 `master`에 합치지 않음, PR도 아직 없음)
- **1~5단계 완료, 다음은 6단계 "입장·인화 연출"부터**
- 지금 되는 것: 입장(임시 화면) → 카메라 8컷 자동 촬영 → 인화(임시 화면) → 꾸미기 미리보기
- 아직 안 되는 것: 사진 저장

5~8단계 중 코드를 먼저 써 둔 것 (아직 테스트하지 않았으므로 아래 체크리스트에서는 미완료):

| 항목 | 파일 | 남은 일 |
|---|---|---|
| 사진 올리기 4장/8장 | `save/upload.ts`, `App.tsx`, `components/UploadButton.tsx` | 장수 안내, 열 수 없는 파일, EXIF 회전, 90도 회전 확인 |
| 뒤로 가기와 확인창 | `navigation.ts`, `components/Dialog.tsx` | 화면별 뒤로 가기, 취소, 새로고침 확인 |
| 카메라 오류 안내 | `components/CameraHelp.tsx` | 거부, 없음, HTTPS 아님 화면 확인 |
| 앱 전환 후 이어 찍기, Wake Lock | `screens/Shoot.tsx` | 자동 테스트 후 실제 폰에서 확인 |
| 효과음 4종 | `audio/index.ts` | 커튼과 인화 소리는 연출을 만들 때 연결 |

아직 시작하지 않은 것: `save/index.ts`, 입장과 인화 연출, 앱 안 브라우저 안내, og 이미지와 홈 화면 아이콘, README, E2E 테스트

정한 내용:

- 올린 사진은 자르지 않고 보관했다가 합성할 때 자른다. 90도 회전 뒤에도 원본에서 다시 자를 수 있다
- 배경지 캐시는 폰 메모리를 위해 최근 4장만 둔다
- 데모 모드(`?demo=1`)는 카운트다운을 빠르게 넘긴다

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

### 4단계: 꾸미기 화면 ✅

- [x] `Decorate.tsx` — 배경지/프레임/비율/구성/흑백 선택 UI
- [x] 미리보기 캔버스 실시간 반영
- [x] 키보드 올라와도 저장 버튼 가리지 않기
- 저장 버튼은 자리만 있고 꺼져 있음 (5단계에서 연결)

---

## 남은 작업

### 5단계: 갤러리 저장, 사진 올리기 ✅

- [x] `save/index.ts` — iOS share / 갤럭시 download / 실패 시 길게 눌러 저장
- [x] 사진 올리기 — 4장/8장 검증, EXIF 회전 처리 (4단계에서 완료)
- [x] 300ms 디바운스 저장본 미리 생성, 저장 버튼 활성화

### 6단계: 입장·인화 연출, 포즈 일러스트, 효과음 ✅

- [x] `Entrance.tsx` — 포토부스 SVG/CSS 외관, 커튼 열리는 애니메이션 (1.2초), 눈 내림, 전구 깜빡임
- [x] `Print.tsx` — 사진줄 내려오는 drop 애니메이션 (4초), 건너뛰기, 인화 소리 연동
- [x] 포즈 일러스트 8종 SVG (선 일러스트) — 3단계에서 완료
- [x] `audio/index.ts` — Web Audio 효과음 4종 완성

### 7단계: 오류 처리, 뒤로 가기, 배포 준비 ✅

- [x] 카메라 권한 거부 / 앱 내 브라우저(카카오톡 등) / HTTPS 없음 오류 화면
- [x] 뒤로 가기 확인 다이얼로그 ("찍은 사진이 사라져요")
- [x] `og-image.svg` (1200×630), `apple-touch-icon.svg` 생성
- [ ] OG image URL — 배포 주소 확정 후 `index.html` 교체 필요
- [x] README 작성

### 8단계: 전체 점검 ✅

- [x] Playwright E2E 테스트 작성 (`e2e/photobooth.spec.ts`) — CI에서 실행 가능
- [ ] 배경지 8종 × 프레임 4종 시각 확인 이미지 — `node e2e/contact-sheet.mjs` (개발 서버 필요)
- [x] `npm run build` 통과 / `npm test` 12/12 통과

---

## 폰에서 확인 필요 (배포 후)

- [ ] 아이폰 Safari: 8컷 촬영 → "이미지 저장"으로 사진 앱에 저장
- [ ] 갤럭시 Chrome/삼성 인터넷: 촬영 → 갤러리에 저장
- [ ] 촬영 중 다른 앱 갔다가 돌아와도 이어서 촬영
- [ ] 저장된 사진 좌우 방향, 선명도, 글자 확인
