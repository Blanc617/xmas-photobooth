import { useState } from 'react';
import { playCurtain } from '../audio';
import { requestCamera } from '../camera';
import UploadButton from '../components/UploadButton';

interface Props {
  isDemo: boolean;
  busy: boolean;
  onEnter: () => void;
  onFiles: (files: File[]) => void;
}

function isInAppBrowser() {
  const ua = navigator.userAgent;
  return /KAKAOTALK|Line\/|Instagram|NAVER|FB_IAB|FBAN|FB4A/i.test(ua);
}

export default function Entrance({ isDemo, busy, onEnter, onFiles }: Props) {
  const [opening, setOpening] = useState(false);
  const [copied, setCopied] = useState(false);
  const inApp = isInAppBrowser();

  if (inApp) {
    const url = window.location.href;
    return (
      <main className="screen entrance inapp-warn">
        <div className="inapp-box">
          <h1 className="inapp-title">Safari나 Chrome에서 열어 주세요</h1>
          <p className="inapp-desc">카카오톡·인스타그램 등 앱 안에서는 카메라를 쓸 수 없어요.</p>
          <button
            className="btn btn-primary"
            onClick={() => {
              navigator.clipboard.writeText(url).then(() => setCopied(true)).catch(() => undefined);
            }}
          >
            {copied ? '복사됐어요!' : '주소 복사하기'}
          </button>
          <p className="inapp-hint">복사한 주소를 Safari나 Chrome에 붙여넣으세요.</p>
        </div>
      </main>
    );
  }

  const handleEnter = () => {
    if (opening || busy) return;
    setOpening(true);
    playCurtain();
    if (!isDemo) requestCamera().catch(() => undefined);
    setTimeout(onEnter, 1200);
  };

  return (
    <main className="screen entrance">
      {/* 눈 내리는 배경 */}
      <div className="snow" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} className="snowflake" style={{
            left: `${(i * 4.17) % 100}%`,
            animationDelay: `${(i * 0.37) % 4}s`,
            animationDuration: `${3 + (i % 4) * 0.7}s`,
            fontSize: `${6 + (i % 4) * 3}px`,
          }}>*</span>
        ))}
      </div>

      {/* 상단 타이틀 */}
      <div className="entrance-header" aria-label="Merry Mini Christmas">
        {/* 왼쪽 — 루돌프 뿔 */}
        <svg className="deco deco-left" viewBox="0 0 60 54" aria-hidden="true">
          {/* 뿔 */}
          <path d="M38 50 Q30 30 20 20 Q12 10 8 4" stroke="#8B4513" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
          <path d="M20 20 Q10 18 4 22" stroke="#8B4513" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
          <path d="M26 32 Q16 32 10 38" stroke="#8B4513" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
          <path d="M8 4 Q2 6 2 12" stroke="#8B4513" strokeWidth="2" fill="none" strokeLinecap="round"/>
          <path d="M8 4 Q14 2 16 8" stroke="#8B4513" strokeWidth="2" fill="none" strokeLinecap="round"/>
          {/* 루돌프 코 */}
          <circle cx="40" cy="50" r="5" fill="#e84040" opacity="0.9"/>
          <circle cx="38" cy="48" r="1.5" fill="white" opacity="0.5"/>
        </svg>

        <h1 className="entrance-title-main">
          <span className="title-merry">Merry</span>
          <span className="title-mini">MINI</span>
          <span className="title-xmas">Christmas</span>
        </h1>

        {/* 오른쪽 — 산타 모자 */}
        <svg className="deco deco-right" viewBox="0 0 60 54" aria-hidden="true">
          {/* 모자 본체 */}
          <path d="M14 38 Q22 10 32 4" stroke="#C8102E" strokeWidth="4" fill="none" strokeLinecap="round"/>
          <path d="M14 38 Q28 36 44 40" stroke="#C8102E" strokeWidth="4" fill="none" strokeLinecap="round"/>
          {/* 모자 흰 띠 */}
          <path d="M12 40 Q28 37 46 42" stroke="white" strokeWidth="5" fill="none" strokeLinecap="round"/>
          <path d="M12 42 Q28 39 46 44" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round"/>
          {/* 모자 꼭대기 방울 */}
          <circle cx="32" cy="4" r="5" fill="white"/>
        </svg>
      </div>

      {/* 포토부스 구조 */}
      <div className="booth-wrap">
        <svg className="booth-svg" viewBox="0 0 280 420" aria-hidden="true">
          <defs>
            <radialGradient id="warmGlow" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#f5a623" stopOpacity="0.3" />
              <stop offset="60%" stopColor="#8B4513" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#2d1b00" stopOpacity="0.8" />
            </radialGradient>
            <linearGradient id="curtainLeft" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#4a0a18" />
              <stop offset="40%" stopColor="#7E1620" />
              <stop offset="100%" stopColor="#5a0a12" />
            </linearGradient>
            <linearGradient id="curtainRight" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#5a0a12" />
              <stop offset="60%" stopColor="#7E1620" />
              <stop offset="100%" stopColor="#4a0a18" />
            </linearGradient>
            <clipPath id="leftClip">
              <rect x="57" y="202" width="83" height="136" />
            </clipPath>
            <clipPath id="rightClip">
              <rect x="140" y="202" width="83" height="136" />
            </clipPath>
          </defs>

          {/* 외벽 */}
          <rect x="30" y="140" width="220" height="260" rx="4" fill="#1a1a2e" />
          {[0,1,2,3,4].map(i => (
            <rect key={i} x="30" y={150 + i * 50} width="220" height="2" fill="#ffffff08" />
          ))}

          {/* 지붕 */}
          <path d="M15 145 L140 60 L265 145 Z" fill="#2a0a0a" />
          <path d="M15 145 L140 60 L265 145 Z" fill="none" stroke="#8B1A1A" strokeWidth="2" />
          {/* 지붕 눈 */}
          <path d="M22 145 Q70 128 140 120 Q210 128 258 145 L258 155 Q210 140 140 133 Q70 140 22 155 Z" fill="white" opacity="0.92" />
          <path d="M55 125 Q100 112 140 108 Q180 112 225 125 L225 132 Q185 118 140 115 Q95 118 55 132 Z" fill="white" opacity="0.7" />

          {/* 간판 */}
          <rect x="60" y="155" width="160" height="36" rx="4" fill="#5a0a12" />
          <rect x="62" y="157" width="156" height="32" rx="3" fill="none" stroke="#D9AE5F" strokeWidth="1.5" />
          <text x="140" y="178" textAnchor="middle" fontFamily="'Pinyon Script', cursive" fontSize="18" fill="#D9AE5F">
            Photo Booth
          </text>

          {/* 창문 */}
          <rect x="55" y="200" width="170" height="140" rx="6" fill="#2d1b00" />
          <rect x="57" y="202" width="166" height="136" rx="5" fill="url(#warmGlow)" />
          <rect x="55" y="200" width="170" height="140" rx="6" fill="none" stroke="#8B6914" strokeWidth="3" />

          {/* 커튼 왼쪽 */}
          <rect
            x="57" y="202" width="90" height="136"
            fill="url(#curtainLeft)"
            clipPath="url(#leftClip)"
            className={opening ? 'curtain curtain-left opening' : 'curtain curtain-left'}
          />
          {/* 커튼 오른쪽 */}
          <rect
            x="150" y="202" width="90" height="136"
            fill="url(#curtainRight)"
            clipPath="url(#rightClip)"
            className={opening ? 'curtain curtain-right opening' : 'curtain curtain-right'}
          />
          {/* 커튼 중앙 주름선 */}
          {!opening && (
            <line x1="140" y1="202" x2="140" y2="338" stroke="#2d0820" strokeWidth="1.5" opacity="0.7" />
          )}

          {/* 커튼 봉 */}
          <rect x="50" y="198" width="180" height="6" rx="3" fill="#8B6914" />
          <circle cx="50" cy="201" r="4" fill="#D9AE5F" />
          <circle cx="230" cy="201" r="4" fill="#D9AE5F" />

          {/* 리스 */}
          <circle cx="140" cy="176" r="11" fill="none" stroke="#1D4334" strokeWidth="8" />
          <circle cx="140" cy="176" r="11" fill="none" stroke="#2d6b4a" strokeWidth="4" />
          <circle cx="140" cy="166" r="4" fill="#7E1620" />
          <circle cx="143" cy="165" r="3" fill="#a01020" />

          {/* 전구 줄 */}
          {[0,1,2,3,4,5,6,7,8].map(i => {
            const x = 35 + i * 26;
            const y = 192 + Math.sin(i * 0.8) * 5;
            const colors = ['#f5c842','#e84040','#4ca8e8','#50c878','#f5c842','#e84040','#4ca8e8','#50c878','#f5c842'];
            return (
              <g key={i}>
                <line x1={x} y1="186" x2={x} y2={y} stroke="#444" strokeWidth="0.8" />
                <ellipse cx={x} cy={y + 5} rx="4" ry="6"
                  fill={colors[i]}
                  className={`bulb bulb-${i % 3}`}
                />
              </g>
            );
          })}

          {/* 바닥 */}
          <rect x="20" y="398" width="240" height="20" rx="2" fill="#16243D" />
          <rect x="30" y="400" width="220" height="6" rx="1" fill="#1e3050" />
        </svg>

        {/* 클릭 가능한 커튼 오버레이 */}
        <button
          className="curtain-btn"
          onClick={handleEnter}
          disabled={opening || busy}
          aria-label="포토부스에 들어가기"
        />
      </div>

      {/* 버튼 영역 */}
      <div className="entrance-actions">
        <button
          className="btn btn-primary entrance-enter"
          onClick={handleEnter}
          disabled={opening || busy}
        >
          {opening ? '들어가는 중…' : '커튼 열고 들어가기'}
        </button>
        <UploadButton onFiles={onFiles} disabled={busy || opening} />
        <p className="entrance-notice">사진은 서버에 저장되지 않아요</p>
      </div>
    </main>
  );
}
