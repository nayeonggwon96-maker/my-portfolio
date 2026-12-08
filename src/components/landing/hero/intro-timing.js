/**
 * 첫 방문 로딩 화면(IntroLoader)의 시간 설정과 재생 여부 판단
 */

/** 첫 방문 로딩 화면을 이미 봤는지 기억하는 키 */
export const INTRO_SEEN_KEY = 'portfolio-intro-seen';
/** 숫자가 0 → 100 으로 올라가는 시간(ms). 기획서 기준 1.2초 이내 */
export const COUNT_DURATION = 1000;
/** 100% 뒤 화면이 위로 걷히는 시간(ms) */
export const LIFT_DURATION = 700;

/**
 * 이번 방문에서 로딩 화면을 보여줄지 정합니다.
 * 처음 방문했고, '동작 줄이기' 설정이 꺼져 있을 때만 보여줍니다.
 * @returns {boolean}
 */
export function shouldPlayIntro() {
  if (typeof window === 'undefined') return false;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  try {
    return !prefersReducedMotion && !window.localStorage.getItem(INTRO_SEEN_KEY);
  } catch {
    return false;
  }
}

/** 로딩 화면이 끝나기까지 걸리는 전체 시간(ms) — 헤드라인 등장 타이밍에 사용 */
export const INTRO_TOTAL = COUNT_DURATION + LIFT_DURATION;
