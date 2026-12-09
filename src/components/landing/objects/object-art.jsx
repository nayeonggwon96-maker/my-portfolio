/**
 * 나를 보여주는 사물 일러스트 (직접 그린 SVG)
 * - 사진 보정으로 디자인을 시작했고(카메라), 제약공학을 전공했고(비커 · 캡슐 · 스포이드),
 *   지금은 화면을 디자인하고 코드로 만듭니다(펜 툴 · 커서 · 브라우저 · 컬러칩 · 타이포 카드).
 * '종이 위의 잉크' 톤에 맞춰 잉크색 선 + 종이색 면으로 그리고, 포인트 색은 조금만 씁니다.
 * 모두 장식용이라 aria-hidden 으로 화면 읽기 프로그램에서는 건너뜁니다.
 *
 * Example usage:
 * <CameraArt />
 */

/** 모든 그림에 공통으로 쓰는 선 스타일 */
const strokeProps = {
  stroke: 'var(--ink)',
  strokeWidth: 3,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

const INK = 'var(--ink)';
const PAPER = 'var(--paper)';
const DEEP = 'var(--paper-deep)';
const SIGNAL = 'var(--signal)';

/** SVG 공통 껍데기 */
function Art({ viewBox, children }) {
  return (
    <svg viewBox={ viewBox } width="100%" height="100%" aria-hidden focusable="false" style={{ display: 'block', overflow: 'visible' }}>
      <g { ...strokeProps }>{ children }</g>
    </svg>
  );
}

/** 카메라 — 사진 보정에서 시작한 디자인 */
export function CameraArt() {
  return (
    <Art viewBox="0 0 220 160">
      <rect x="28" y="20" width="26" height="14" rx="3" fill={ SIGNAL } />
      <path d="M70 36l12-22h56l12 22" fill={ PAPER } />
      <rect x="10" y="34" width="200" height="118" rx="16" fill={ PAPER } />
      <path d="M10 64h40" />
      <path d="M170 64h40" />
      <circle cx="110" cy="94" r="42" fill={ DEEP } />
      <circle cx="110" cy="94" r="28" fill={ PAPER } />
      <circle cx="110" cy="94" r="12" fill={ INK } />
      <path d="M96 80a20 20 0 0 1 12-6" stroke={ PAPER } strokeWidth="4" />
      <rect x="166" y="44" width="28" height="12" rx="3" fill={ DEEP } />
    </Art>
  );
}

/** 컬러칩 부채 */
export function SwatchArt() {
  const cards = [
    { angle: -20, fill: DEEP },
    { angle: 0, fill: INK },
    { angle: 20, fill: SIGNAL },
  ];
  return (
    <Art viewBox="0 0 220 230">
      { cards.map(({ angle, fill }) => (
        <g key={ angle } transform={ `rotate(${angle} 110 205)` }>
          <rect x="82" y="20" width="56" height="190" rx="6" fill={ PAPER } />
          <rect x="82" y="20" width="56" height="110" rx="6" fill={ fill } />
          <path d="M82 130h56" />
          <path d="M94 150h32" strokeWidth="2.5" />
          <path d="M94 164h20" strokeWidth="2.5" />
        </g>
      )) }
      <circle cx="110" cy="196" r="6" fill={ PAPER } />
    </Art>
  );
}

/** 삼각 플라스크 — 제약공학 전공 */
export function FlaskArt() {
  return (
    <Art viewBox="0 0 180 232">
      <path d="M76 22v62L30 194a14 14 0 0 0 13 20h94a14 14 0 0 0 13-20L104 84V22z" fill={ PAPER } />
      <path d="M50 150q20-8 40 0t40 0l22 46a10 10 0 0 1-9 14H37a10 10 0 0 1-9-14z" fill={ SIGNAL } stroke="none" />
      <path d="M76 22v62L30 194a14 14 0 0 0 13 20h94a14 14 0 0 0 13-20L104 84V22" fill="none" />
      <rect x="64" y="12" width="52" height="12" rx="4" fill={ DEEP } />
      <path d="M50 150q20-8 40 0t40 0" fill="none" />
      <circle cx="80" cy="180" r="6" fill={ PAPER } />
      <circle cx="104" cy="168" r="4" fill={ PAPER } />
      <circle cx="98" cy="122" r="4" fill={ PAPER } />
      <circle cx="88" cy="104" r="3" fill={ PAPER } />
    </Art>
  );
}

/** 캡슐 알약 */
export function CapsuleArt() {
  return (
    <Art viewBox="0 0 220 110">
      <rect x="10" y="20" width="200" height="70" rx="35" fill={ PAPER } />
      <path d="M45 20h65v70H45a35 35 0 0 1 0-70z" fill={ SIGNAL } />
      <path d="M36 40h44" stroke={ PAPER } strokeWidth="5" />
      <path d="M130 40h40" stroke={ DEEP } strokeWidth="5" />
    </Art>
  );
}

/** 펜 툴 (벡터 펜촉 + 기준점 · 핸들) */
export function PenToolArt() {
  return (
    <Art viewBox="0 0 220 230">
      {/* 베지어 핸들 */}
      <path d="M16 70L84 30" strokeWidth="2" />
      <rect x="8" y="62" width="16" height="16" fill={ PAPER } strokeWidth="2.5" />
      <circle cx="84" cy="30" r="7" fill={ SIGNAL } strokeWidth="2.5" />
      {/* 펜촉 */}
      <path d="M120 18L170 120l-24 74h-52L70 120z" fill={ PAPER } />
      <path d="M120 18v92" />
      <circle cx="120" cy="120" r="11" fill={ PAPER } />
      <rect x="88" y="194" width="64" height="28" rx="4" fill={ DEEP } />
    </Art>
  );
}

/** 마우스 커서 + 클릭 */
export function CursorArt() {
  return (
    <Art viewBox="0 0 160 200">
      <g stroke={ SIGNAL }>
        <path d="M14 6l8 10" />
        <path d="M2 34h12" />
        <path d="M44 4l-4 12" />
      </g>
      <path d="M30 24v146l38-36 26 58 30-13-26-58h52z" fill={ PAPER } />
    </Art>
  );
}

/** 브라우저 창 + </> */
export function BrowserArt() {
  return (
    <Art viewBox="0 0 260 180">
      <rect x="8" y="8" width="244" height="164" rx="10" fill={ PAPER } />
      <path d="M8 40V18a10 10 0 0 1 10-10h224a10 10 0 0 1 10 10v22z" fill={ DEEP } />
      <circle cx="26" cy="24" r="4" fill={ INK } stroke="none" />
      <circle cx="40" cy="24" r="4" fill={ INK } stroke="none" />
      <circle cx="54" cy="24" r="4" fill={ INK } stroke="none" />
      <rect x="76" y="17" width="150" height="14" rx="7" fill={ PAPER } strokeWidth="2.5" />
      <path d="M104 80l-26 26 26 26" strokeWidth="6" fill="none" />
      <path d="M156 80l26 26-26 26" strokeWidth="6" fill="none" />
      <path d="M142 72l-24 68" strokeWidth="6" stroke={ SIGNAL } />
    </Art>
  );
}

/** 스포이드 — 실험실과 디자인 툴 모두의 도구 */
export function DropperArt() {
  return (
    <Art viewBox="0 0 80 250">
      <rect x="20" y="8" width="40" height="58" rx="20" fill={ INK } />
      <rect x="14" y="64" width="52" height="14" rx="4" fill={ DEEP } />
      <path d="M28 78h24v108l-12 30-12-30z" fill={ PAPER } />
      <path d="M30 150h20v36l-10 25-10-25z" fill={ SIGNAL } stroke="none" />
      <path d="M28 78h24v108l-12 30-12-30z" fill="none" />
      <path d="M40 228c-5 7-7 10-7 13a7 7 0 0 0 14 0c0-3-2-6-7-13z" fill={ SIGNAL } />
    </Art>
  );
}

/** 타이포 견본 카드 Aa */
export function TypeCardArt() {
  return (
    <Art viewBox="0 0 200 200">
      <rect x="10" y="10" width="180" height="180" rx="8" fill={ PAPER } />
      <path d="M26 30h40" strokeWidth="2.5" />
      <path d="M150 30h24" strokeWidth="2.5" />
      <text
        x="100"
        y="136"
        textAnchor="middle"
        fill={ INK }
        stroke="none"
        style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 104 }}
      >
        Aa
      </text>
      <path d="M26 150h148" strokeWidth="1.5" strokeDasharray="4 6" />
      <path d="M26 172h60" strokeWidth="2.5" />
      <rect x="156" y="164" width="16" height="16" fill={ SIGNAL } strokeWidth="2.5" />
    </Art>
  );
}
