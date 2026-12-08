import { useEffect, useRef, useState } from 'react';

/** 가로 슬라이드를 켤 최소 화면 너비 (이보다 좁으면 손가락으로 넘기는 일반 가로 스크롤) */
const DESKTOP_QUERY = '(min-width: 900px) and (prefers-reduced-motion: no-preference)';

/** 스크롤을 따라가는 부드러움 (0~1, 작을수록 천천히 따라옵니다) */
const SMOOTHING = 0.12;

/**
 * useHorizontalScroll 훅
 * 세로 스크롤을 가로 이동으로 바꿔줍니다.
 * 섹션(sectionRef)이 화면 맨 위에 닿으면 안쪽 화면이 고정(sticky)되고,
 * 계속 내리는 만큼 트랙(trackRef)이 왼쪽으로 이동합니다.
 *
 * 동작 원리:
 * 1. 트랙이 움직여야 할 거리 = 트랙 전체 너비 - 화면 너비
 * 2. 섹션 높이 = 그 거리 + 화면 높이 → 세로로 그만큼 스크롤할 공간이 생깁니다.
 * 3. 섹션 안에서 스크롤한 비율(0~1)만큼 트랙을 translateX 로 옮깁니다.
 *
 * @param {Array} deps - 트랙 내용이 바뀌면 다시 측정할 값들 (예: 프로젝트 목록)
 * @returns {{ sectionRef, trackRef, isEnabled: boolean, progress: number, sectionHeight: number|null }}
 */
export function useHorizontalScroll(deps = []) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [isEnabled, setIsEnabled] = useState(() => window.matchMedia(DESKTOP_QUERY).matches);
  const [sectionHeight, setSectionHeight] = useState(null);
  const [progress, setProgress] = useState(0);

  // 화면 크기 · 동작 줄이기 설정이 바뀌면 켜고 끕니다.
  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY);
    const handleChange = () => setIsEnabled(media.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!isEnabled || !section || !track) {
      setSectionHeight(null);
      if (track) track.style.transform = '';
      return undefined;
    }

    let distance = 0;
    let currentX = 0;
    let frameId = 0;

    const measure = () => {
      distance = Math.max(0, track.scrollWidth - window.innerWidth);
      setSectionHeight(distance + window.innerHeight);
    };

    // 매 프레임 목표 위치를 조금씩 따라가서 부드럽게 움직입니다.
    const tick = () => {
      const rect = section.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0;
      const targetX = -ratio * distance;

      currentX += (targetX - currentX) * SMOOTHING;
      if (Math.abs(targetX - currentX) < 0.1) currentX = targetX;

      track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
      const visibleRatio = distance > 0 ? -currentX / distance : 0;
      setProgress((prev) => (Math.abs(prev - visibleRatio) > 0.001 ? visibleRatio : prev));
      frameId = requestAnimationFrame(tick);
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(track);
    window.addEventListener('resize', measure);
    measure();
    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', measure);
      track.style.transform = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEnabled, ...deps]);

  return { sectionRef, trackRef, isEnabled, progress, sectionHeight };
}
