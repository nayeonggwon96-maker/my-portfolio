import { useEffect, useState } from 'react';

/** 움직임을 켤 조건 ('동작 줄이기'를 켠 사람에게는 정적인 화면) */
const MOTION_QUERY = '(prefers-reduced-motion: no-preference)';

/**
 * 스크롤 연출(화면 고정 · 움직임)을 켜도 되는지 알려줍니다.
 * 기기 설정의 '동작 줄이기'가 바뀌면 바로 다시 계산합니다.
 * @returns {boolean} 움직임을 켜도 되면 true
 *
 * Example usage:
 * const isAnimated = useMotionAllowed();
 */
export function useMotionAllowed() {
  const [isAllowed, setIsAllowed] = useState(() => window.matchMedia(MOTION_QUERY).matches);

  useEffect(() => {
    const media = window.matchMedia(MOTION_QUERY);
    const handleChange = () => setIsAllowed(media.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  return isAllowed;
}
