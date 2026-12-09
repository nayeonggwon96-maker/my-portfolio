import { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { stretchUpSx } from '../../../utils/stretch-text';

/** 움직임을 켤 조건 ('동작 줄이기'를 켠 사람에게는 다 칠해진 마지막 화면만 보여줍니다) */
const MOTION_QUERY = '(prefers-reduced-motion: no-preference)';
/** 화면에 고정된 채로 스크롤하는 길이 = 화면 높이 × 이 값 */
const PIN_LENGTH_RATIO = 2.2;
/** 붓질이 시작 · 끝나는 진행률 (고정된 뒤 잠깐 문구를 읽을 틈을 주고, 끝나면 새 문구가 나타납니다) */
const PAINT_START = 0.08;
const PAINT_END = 0.72;
/** 새 문구가 나타나는 구간 */
const MESSAGE_FADE = { from: 0.74, to: 0.92 };

/**
 * ✏️ 붓질 경로 (viewBox 1000 × 500 기준, 위에서 아래로 차례대로 칠해집니다)
 * 좌 → 우, 우 → 좌로 번갈아 지나가며 글자를 덮습니다. width 는 붓 굵기입니다.
 */
const STROKES = [
  { d: 'M40 50 C 300 20, 640 90, 960 40', width: 150 },
  { d: 'M970 145 C 700 115, 340 185, 30 135', width: 150 },
  { d: 'M30 245 C 320 205, 660 285, 970 235', width: 160 },
  { d: 'M970 345 C 680 305, 330 385, 30 335', width: 150 },
  { d: 'M30 440 C 300 410, 660 480, 970 430', width: 150 },
];

/** 0~1 사이로 자릅니다 */
const clamp01 = (value) => Math.min(1, Math.max(0, value));

/** 지워질 문구 — 회색 디스플레이 */
const grayWordSx = {
  display: 'inline-block',
  fontFamily: 'var(--font-display)',
  fontWeight: 800,
  letterSpacing: '-0.03em',
  color: 'var(--graphite)',
  ...stretchUpSx(),
};

/** 세리프 이탤릭 */
const serifSx = {
  fontFamily: 'var(--font-serif)',
  fontStyle: 'italic',
  fontWeight: 400,
  letterSpacing: '-0.01em',
};

/**
 * PaintOverSection 컴포넌트
 * Contact 바로 위의 장면입니다. 화면에 고정된 채로 스크롤하면
 * 잉크색 붓질이 'SAME OLD templates?' 문구를 한 줄씩 덮어 지우고,
 * 다 칠해진 면 위에 'Let's paint something new.' 가 종이색 글자로 나타납니다.
 * 붓 자국은 SVG 선(stroke-dashoffset)을 스크롤 진행률만큼 그려서 만들고,
 * feTurbulence 필터로 가장자리를 거칠게 해 물감처럼 보이게 합니다.
 *
 * Props: 없음 (붓질 경로는 위의 STROKES 에서 수정)
 *
 * Example usage:
 * <PaintOverSection />
 */
function PaintOverSection() {
  const sectionRef = useRef(null);
  const strokeRefs = useRef([]);
  const messageRef = useRef(null);
  const [isAnimated, setIsAnimated] = useState(() => window.matchMedia(MOTION_QUERY).matches);

  useEffect(() => {
    const media = window.matchMedia(MOTION_QUERY);
    const handleChange = () => setIsAnimated(media.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!isAnimated || !section) return undefined;

    let frameId = 0;
    const update = () => {
      frameId = 0;
      const viewport = window.innerHeight;
      const progress = clamp01(-section.getBoundingClientRect().top / (viewport * PIN_LENGTH_RATIO));

      // 붓질: 전체 붓질 구간을 획 수만큼 나눠 한 획씩 차례대로 그립니다.
      const paint = clamp01((progress - PAINT_START) / (PAINT_END - PAINT_START)) * STROKES.length;
      strokeRefs.current.forEach((element, index) => {
        if (!element) return;
        const t = clamp01(paint - index);
        element.style.strokeDashoffset = String(1 - t);
        // 길이 0 인 선도 둥근 끝(점)이 보이므로, 시작 전에는 아예 숨깁니다.
        element.style.visibility = t > 0 ? 'visible' : 'hidden';
      });

      if (messageRef.current) {
        const t = clamp01((progress - MESSAGE_FADE.from) / (MESSAGE_FADE.to - MESSAGE_FADE.from));
        messageRef.current.style.opacity = String(t);
        messageRef.current.style.transform = `translateY(${(1 - t) * 24}px)`;
      }
    };
    const requestUpdate = () => { if (!frameId) frameId = requestAnimationFrame(update); };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    update();
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, [isAnimated]);

  const canvas = (
    <Box
      sx={{
        position: 'relative',
        width: 'min(1100px, 92vw)',
        aspectRatio: { xs: '1 / 1', md: '2 / 1' },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* 지워질 문구 */}
      <Box
        aria-hidden
        sx={{
          m: 0,
          textAlign: 'center',
          lineHeight: 1.05,
          fontSize: { xs: 'clamp(3rem, 16vw, 6rem)', md: 'clamp(5rem, 11vw, 11rem)' },
          color: 'var(--ink)',
        }}
      >
        <Box sx={{ ...grayWordSx, fontSize: '0.8em' }}>SAME OLD</Box>
        <Box sx={ serifSx }>templates?</Box>
      </Box>

      {/* 붓질 */}
      <Box
        component="svg"
        viewBox="0 0 1000 500"
        preserveAspectRatio="none"
        aria-hidden
        focusable="false"
        sx={{ position: 'absolute', top: '-6%', left: 0, width: '100%', height: '112%', overflow: 'visible', pointerEvents: 'none' }}
      >
        <defs>
          {/* 붓 자국 가장자리를 거칠게 */}
          <filter id="paint-rough" x="-10%" y="-20%" width="120%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.018 0.09" numOctaves="3" seed="7" />
            <feDisplacementMap in="SourceGraphic" scale="34" />
          </filter>
        </defs>
        <g filter="url(#paint-rough)" fill="none" stroke="var(--ink)" strokeLinecap="round">
          { STROKES.map((stroke, index) => (
            <path
              key={ stroke.d }
              ref={ (element) => { strokeRefs.current[index] = element; } }
              d={ stroke.d }
              pathLength="1"
              strokeWidth={ stroke.width }
              strokeDasharray="1 1"
              strokeDashoffset={ isAnimated ? 1 : 0 }
              visibility={ isAnimated ? 'hidden' : 'visible' }
            />
          )) }
        </g>
      </Box>

      {/* 다 칠해진 면 위에 나타나는 새 문구 */}
      <Box
        ref={ messageRef }
        component="p"
        sx={{
          position: 'absolute',
          inset: 0,
          m: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          color: 'var(--paper)',
          fontSize: { xs: 'clamp(2.6rem, 13vw, 5rem)', md: 'clamp(4rem, 8.5vw, 8.5rem)' },
          lineHeight: 1.05,
          opacity: isAnimated ? 0 : 1,
          wordBreak: 'keep-all',
        }}
      >
        <Box component="span" sx={{ ...grayWordSx, color: 'var(--paper)', fontSize: '0.72em' }}>LET&apos;S PAINT</Box>
        <Box component="span" sx={ serifSx }>
          something new
          <Box component="span" sx={{ color: 'var(--signal)', fontStyle: 'normal' }}>.</Box>
        </Box>
      </Box>
    </Box>
  );

  // '동작 줄이기': 고정 없이 다 칠해진 마지막 장면만
  if (!isAnimated) {
    return (
      <Box component="section" aria-label="Let's paint something new." sx={{ display: 'flex', justifyContent: 'center', py: { xs: 4, md: 8 } }}>
        { canvas }
      </Box>
    );
  }

  return (
    <Box
      ref={ sectionRef }
      component="section"
      aria-label="Let's paint something new."
      sx={{ position: 'relative', height: `calc(100vh * ${1 + PIN_LENGTH_RATIO})` }}
    >
      <Box sx={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        { canvas }
      </Box>
    </Box>
  );
}

export default PaintOverSection;
