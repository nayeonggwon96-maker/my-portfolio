/**
 * 책상 위 사물 일러스트 (직접 그린 SVG)
 * '종이 위의 잉크' 톤에 맞춰 잉크색 선 + 종이색 면으로 그리고, 포인트 색은 아주 조금만 씁니다.
 * 모두 장식용이라 aria-hidden 으로 화면 읽기 프로그램에서는 건너뜁니다.
 *
 * Example usage:
 * <BulbArt />
 */

/** 모든 그림에 공통으로 쓰는 선 스타일 */
const strokeProps = {
  stroke: 'var(--ink)',
  strokeWidth: 3,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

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

/** 전구 — 아이디어 */
export function BulbArt() {
  return (
    <Art viewBox="0 0 200 200">
      {/* 빛 */}
      <g stroke={ SIGNAL }>
        <path d="M100 0v12" />
        <path d="M38 22l8 8" />
        <path d="M162 22l-8 8" />
        <path d="M18 76h12" />
        <path d="M170 76h12" />
      </g>
      <path d="M100 22c-33 0-57 24-57 55 0 21 11 35 22 46 8 8 11 16 11 26v8h48v-8c0-10 3-18 11-26 11-11 22-25 22-46 0-31-24-55-57-55z" fill={ PAPER } />
      <path d="M66 70c2-14 12-25 26-29" />
      <path d="M86 157v-36l14-16 14 16v36" fill="none" />
      <rect x="76" y="157" width="48" height="12" rx="3" fill={ DEEP } />
      <rect x="80" y="169" width="40" height="11" rx="3" fill={ DEEP } />
      <path d="M88 180h24l-5 10h-14z" fill="var(--ink)" />
    </Art>
  );
}

/** 노트북 — 화면에 코드 몇 줄과 깜빡이는 커서 */
export function LaptopArt() {
  return (
    <Art viewBox="0 0 260 172">
      <rect x="38" y="8" width="184" height="124" rx="8" fill={ PAPER } />
      <rect x="50" y="20" width="160" height="100" rx="3" fill={ DEEP } />
      <circle cx="62" cy="31" r="2.5" fill="var(--ink)" stroke="none" />
      <circle cx="72" cy="31" r="2.5" fill="var(--ink)" stroke="none" />
      <circle cx="82" cy="31" r="2.5" fill="var(--ink)" stroke="none" />
      <path d="M64 52h44" />
      <path d="M78 66h72" />
      <path d="M78 80h48" />
      <path d="M64 94h30" />
      <rect x="132" y="74" width="5" height="12" fill={ SIGNAL } stroke="none" />
      <path d="M12 132h236l-14 28a8 8 0 0 1-7 4H33a8 8 0 0 1-7-4z" fill={ PAPER } />
      <path d="M108 132h44v5a4 4 0 0 1-4 4h-36a4 4 0 0 1-4-4z" fill={ DEEP } />
    </Art>
  );
}

/** 펼친 책 + 분홍 책갈피 */
export function BookArt() {
  return (
    <Art viewBox="0 0 240 176">
      <path d="M8 40v118c40-10 80-6 112 12 32-18 72-22 112-12V40" fill={ DEEP } />
      <path d="M120 38C94 22 50 20 18 28v114c32-8 76-6 102 12z" fill={ PAPER } />
      <path d="M120 38c26-16 70-18 102-10v114c-32-8-76-6-102 12z" fill={ PAPER } />
      <path d="M120 38v116" />
      <g strokeWidth="2.5">
        <path d="M36 52c20-4 42-3 64 4" />
        <path d="M36 70c20-4 42-3 64 4" />
        <path d="M36 88c20-4 42-3 64 4" />
        <path d="M36 106c14-3 28-2 42 1" />
        <path d="M140 56c22-7 44-8 64-4" />
        <path d="M140 74c22-7 44-8 64-4" />
        <path d="M140 92c14-5 30-6 44-4" />
      </g>
      <path d="M182 26v40l9-8 9 8V24" fill={ SIGNAL } />
    </Art>
  );
}

/** 연필 (세로) */
export function PencilArt() {
  return (
    <Art viewBox="0 0 60 260">
      <path d="M14 42L30 4l16 38z" fill={ PAPER } />
      <path d="M24 18L30 4l6 14z" fill="var(--ink)" />
      <rect x="14" y="42" width="32" height="168" fill={ PAPER } />
      <path d="M25 42v168" />
      <path d="M35 42v168" />
      <rect x="14" y="210" width="32" height="18" fill={ DEEP } />
      <path d="M14 216h32" strokeWidth="2" />
      <path d="M14 222h32" strokeWidth="2" />
      <path d="M14 228h32v14a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill={ SIGNAL } />
    </Art>
  );
}

/** 머그컵 + 김 */
export function MugArt() {
  return (
    <Art viewBox="0 0 200 200">
      <g fill="none">
        <path d="M72 44c-9-10 9-16 0-28" />
        <path d="M92 44c-9-10 9-16 0-28" />
        <path d="M112 44c-9-10 9-16 0-28" />
      </g>
      <path d="M140 82h12a22 22 0 0 1 0 44h-12" fill="none" strokeWidth="10" stroke="var(--ink)" />
      <path d="M140 82h12a22 22 0 0 1 0 44h-12" fill="none" strokeWidth="4" stroke={ PAPER } />
      <path d="M38 58h104v88a30 30 0 0 1-30 30H68a30 30 0 0 1-30-30z" fill={ PAPER } />
      <path d="M46 70h88" />
      <path d="M90 134c-9-7-16-12-16-19a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 7-7 12-16 19z" fill={ SIGNAL } />
    </Art>
  );
}

/** 화분 */
export function PlantArt() {
  return (
    <Art viewBox="0 0 200 240">
      <path d="M100 142V64" />
      <path d="M100 104c-30-2-48-20-50-46 26 0 46 18 50 46z" fill={ PAPER } />
      <path d="M100 104c-14-8-30-24-40-36" strokeWidth="2" />
      <path d="M100 90c26-4 42-24 42-50-24 2-42 22-42 50z" fill={ PAPER } />
      <path d="M100 90c12-12 26-30 34-42" strokeWidth="2" />
      <path d="M100 68c-11-14-11-34 0-50 11 16 11 36 0 50z" fill={ PAPER } />
      <path d="M58 152h84l-10 74a8 8 0 0 1-8 7H76a8 8 0 0 1-8-7z" fill={ PAPER } />
      <rect x="50" y="138" width="100" height="18" rx="4" fill={ DEEP } />
    </Art>
  );
}

/** 마우스 + 선 */
export function MouseArt() {
  return (
    <Art viewBox="0 0 140 230">
      <path d="M70 50c0-24 14-30 26-30s20-8 20-18" fill="none" />
      <rect x="20" y="50" width="100" height="170" rx="50" fill={ PAPER } />
      <path d="M70 50v66" />
      <path d="M20 116h100" />
      <rect x="64" y="70" width="12" height="26" rx="6" fill={ SIGNAL } />
    </Art>
  );
}

/** 자 (눈금) */
export function RulerArt() {
  const ticks = Array.from({ length: 19 }, (_, index) => index);
  return (
    <Art viewBox="0 0 260 72">
      <rect x="6" y="10" width="248" height="52" rx="4" fill={ DEEP } />
      { ticks.map((index) => (
        <path key={ index } d={ `M${22 + index * 12} 10v${index % 4 === 0 ? 20 : 11}` } strokeWidth="2" />
      )) }
      <circle cx="236" cy="44" r="5" fill={ PAPER } />
    </Art>
  );
}

/** 메모지 + 압정 */
export function NoteArt() {
  return (
    <Art viewBox="0 0 180 180">
      <path d="M20 22h140v108l-30 30H20z" fill={ PAPER } />
      <path d="M160 130h-30v30" fill={ DEEP } />
      <g strokeWidth="2.5">
        <path d="M40 62h80" />
        <path d="M40 82h96" />
        <path d="M40 102h56" />
      </g>
      <circle cx="90" cy="26" r="11" fill={ SIGNAL } />
    </Art>
  );
}
