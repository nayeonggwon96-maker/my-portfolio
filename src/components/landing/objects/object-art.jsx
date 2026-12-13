/**
 * 웹디자이너의 작업 도구 일러스트 (직접 그린 SVG)
 * 노트북 · 브라우저 · 스마트폰(반응형) · 와이어프레임 · 레이어 · UI 토글 · 펜 툴 · 커서 · 컬러칩 · 타이포 카드
 * '종이 위의 잉크' 톤에 맞춰 잉크색 선 + 종이색 면으로 그리고, 포인트 색은 조금만 씁니다.
 * 모두 장식용이라 aria-hidden 으로 화면 읽기 프로그램에서는 건너뜁니다.
 *
 * Example usage:
 * <BrowserArt />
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

/** 스마트폰 — 반응형 모바일 화면 */
export function PhoneArt() {
  return (
    <Art viewBox="0 0 120 230">
      <rect x="10" y="6" width="100" height="218" rx="18" fill={ PAPER } />
      <rect x="18" y="24" width="84" height="182" rx="6" fill={ DEEP } />
      <rect x="46" y="12" width="28" height="6" rx="3" fill={ INK } stroke="none" />
      <rect x="26" y="34" width="68" height="10" rx="3" fill={ PAPER } strokeWidth="2.5" />
      <rect x="26" y="52" width="68" height="50" rx="4" fill={ PAPER } strokeWidth="2.5" />
      <path d="M30 96l18-22 14 14 10-10 18 18" fill="none" strokeWidth="2.5" />
      <circle cx="80" cy="64" r="4" fill={ INK } stroke="none" />
      <path d="M26 118h68" strokeWidth="2.5" />
      <path d="M26 130h44" strokeWidth="2.5" />
      <rect x="26" y="178" width="68" height="18" rx="9" fill={ SIGNAL } strokeWidth="2.5" />
    </Art>
  );
}

/** 레이어 — 겹겹이 쌓인 디자인 레이어 */
export function LayersArt() {
  const layer = (y) => `M110 ${y}L200 ${y + 40}L110 ${y + 80}L20 ${y + 40}z`;
  return (
    <Art viewBox="0 0 220 200">
      <path d={ layer(100) } fill={ INK } />
      <path d={ layer(60) } fill={ DEEP } />
      <path d={ layer(20) } fill={ PAPER } />
      <path d="M110 44l30 16-30 16-30-16z" fill={ SIGNAL } strokeWidth="2.5" />
    </Art>
  );
}

/** 와이어프레임 — 레이아웃 설계 */
export function WireframeArt() {
  return (
    <Art viewBox="0 0 220 180">
      <rect x="8" y="8" width="204" height="164" rx="8" fill={ PAPER } />
      <rect x="20" y="20" width="180" height="14" rx="3" fill={ DEEP } strokeWidth="2.5" />
      <rect x="20" y="44" width="112" height="70" fill="none" strokeWidth="2.5" />
      <path d="M20 44l112 70M132 44L20 114" strokeWidth="1.5" />
      <path d="M144 50h56M144 64h56M144 78h36" strokeWidth="2.5" />
      <rect x="20" y="126" width="52" height="34" rx="3" fill={ DEEP } strokeWidth="2.5" />
      <rect x="84" y="126" width="52" height="34" rx="3" fill={ SIGNAL } strokeWidth="2.5" />
      <rect x="148" y="126" width="52" height="34" rx="3" fill={ DEEP } strokeWidth="2.5" />
    </Art>
  );
}

/** UI 컴포넌트 — 토글 · 체크박스 · 슬라이더 */
export function ToggleArt() {
  return (
    <Art viewBox="0 0 220 150">
      <rect x="8" y="8" width="204" height="134" rx="14" fill={ PAPER } />
      <rect x="28" y="28" width="76" height="40" rx="20" fill={ SIGNAL } />
      <circle cx="84" cy="48" r="14" fill={ PAPER } />
      <rect x="150" y="30" width="36" height="36" rx="8" fill={ INK } />
      <path d="M158 48l7 7 14-14" stroke={ PAPER } strokeWidth="4" fill="none" />
      <path d="M28 106h164" strokeWidth="2.5" />
      <path d="M28 106h100" strokeWidth="7" />
      <circle cx="128" cy="106" r="12" fill={ PAPER } />
    </Art>
  );
}

/** 노트북 — 디자인 툴 화면 (레이어 패널 · 캔버스 위 선택된 도형) */
export function LaptopArt() {
  return (
    <Art viewBox="0 0 260 172">
      <rect x="38" y="8" width="184" height="124" rx="8" fill={ PAPER } />
      <rect x="50" y="20" width="160" height="100" rx="3" fill={ DEEP } />
      {/* 왼쪽 레이어 패널 */}
      <path d="M88 20v100" strokeWidth="2" />
      <path d="M58 34h22M58 46h22M58 58h16" strokeWidth="2.5" />
      {/* 캔버스 위 선택된 도형 + 조절점 */}
      <rect x="112" y="44" width="70" height="50" rx="2" fill={ PAPER } strokeWidth="2.5" />
      <circle cx="147" cy="69" r="12" fill={ SIGNAL } strokeWidth="2.5" />
      <g fill={ PAPER } strokeWidth="2">
        <rect x="108" y="40" width="8" height="8" />
        <rect x="178" y="40" width="8" height="8" />
        <rect x="108" y="90" width="8" height="8" />
        <rect x="178" y="90" width="8" height="8" />
      </g>
      <path d="M12 132h236l-14 28a8 8 0 0 1-7 4H33a8 8 0 0 1-7-4z" fill={ PAPER } />
      <path d="M108 132h44v5a4 4 0 0 1-4 4h-36a4 4 0 0 1-4-4z" fill={ DEEP } />
    </Art>
  );
}

/**
 * 페인트 롤러 (위: 롤러 · 아래: 손잡이)
 * 롤러 몸통은 viewBox 기준 x 10~290, 세로 가운데 y 45 입니다. (칠한 자국을 이 위치에 맞춥니다)
 */
export function RollerArt() {
  return (
    <Art viewBox="0 0 300 400">
      {/* 롤러 몸통 + 털 결 */}
      <rect x="10" y="12" width="280" height="66" rx="30" fill={ PAPER } />
      <g strokeWidth="1.5" opacity="0.35">
        <path d="M40 24v42M70 20v50M100 24v42M130 20v50M160 24v42M190 20v50M220 24v42M250 20v50" />
      </g>
      {/* 손잡이로 이어지는 철사 프레임 */}
      <path d="M290 45h4a6 6 0 0 1 6 6v40c0 40-150 30-150 90v54" fill="none" strokeWidth="5" />
      {/* 쇠 고리 + 손잡이 */}
      <rect x="138" y="232" width="24" height="18" rx="3" fill={ DEEP } />
      <rect x="128" y="250" width="44" height="146" rx="18" fill={ INK } />
    </Art>
  );
}
