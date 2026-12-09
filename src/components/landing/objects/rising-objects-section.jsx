import { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { stretchUpSx } from '../../../utils/stretch-text';
import { BrowserArt, CursorArt, LaptopArt, LayersArt, PenToolArt, PhoneArt, SwatchArt, ToggleArt, TypeCardArt, WireframeArt } from './object-art';

/** 움직임을 켤 조건 ('동작 줄이기'를 켠 사람에게는 정적인 화면) */
const MOTION_QUERY = '(prefers-reduced-motion: no-preference)';
/** 화면에 고정된 채로 스크롤하는 길이 = 화면 높이 × 이 값 */
const PIN_LENGTH_RATIO = 2.4;
/** 섹션 윗변이 화면의 이 위치(아래에서부터 비율)에 오면 사물이 올라오기 시작합니다 */
const LEAD_RATIO = 0.4;
/** 회색 글자가 사라지는 구간 (전체 진행률 기준) */
const GRAY_FADE = { from: 0.45, to: 0.7 };

/**
 * ✏️ 올라오는 사물 목록
 * - left: 가로 위치(%) · leftXs: 모바일 가로 위치(%, 없으면 left) · width: PC 너비(vw) · widthXs: 모바일 너비(vw)
 * - start: 올라오기 시작하는 진행률(0~1) · span: 화면을 다 지나가는 데 걸리는 진행률
 *   (span 이 작을수록 빨리 지나갑니다 → 사물마다 속도가 달라 보이는 효과)
 * - rotate: [시작 각도, 끝 각도]
 */
const OBJECTS = [
  { id: 'wireframe', Art: WireframeArt, left: 5, width: 15, widthXs: 34, start: 0, span: 0.45, rotate: [-10, 6] },
  { id: 'phone', Art: PhoneArt, left: 30, width: 7, widthXs: 16, start: 0.04, span: 0.38, rotate: [16, -6] },
  { id: 'browser', Art: BrowserArt, left: 60, leftXs: 48, width: 20, widthXs: 46, start: 0.12, span: 0.5, rotate: [5, -4] },
  { id: 'swatch', Art: SwatchArt, left: 18, width: 12, widthXs: 28, start: 0.24, span: 0.46, rotate: [-8, 10] },
  { id: 'toggle', Art: ToggleArt, left: 80, leftXs: 62, width: 13, widthXs: 32, start: 0.3, span: 0.4, rotate: [-14, 8] },
  { id: 'layers', Art: LayersArt, left: 42, width: 13, widthXs: 30, start: 0.4, span: 0.5, rotate: [-6, 6] },
  { id: 'cursor', Art: CursorArt, left: 73, width: 7, widthXs: 16, start: 0.5, span: 0.38, rotate: [-12, 8] },
  { id: 'pen', Art: PenToolArt, left: 5, width: 11, widthXs: 26, start: 0.55, span: 0.4, rotate: [18, -4] },
  { id: 'type', Art: TypeCardArt, left: 52, width: 10, widthXs: 24, start: 0.6, span: 0.4, rotate: [-12, 6] },
  { id: 'laptop', Art: LaptopArt, left: 72, leftXs: 44, width: 18, widthXs: 44, start: 0.64, span: 0.36, rotate: [6, -3] },
];

/** 0~1 사이로 자릅니다 */
const clamp01 = (value) => Math.min(1, Math.max(0, value));

/** 큰 글자 — 검정 세리프(남는 글자) */
const blackWordSx = {
  fontFamily: 'var(--font-serif)',
  fontStyle: 'italic',
  fontWeight: 400,
  color: 'var(--ink)',
  letterSpacing: '-0.01em',
};

/** 큰 글자 — 회색 디스플레이(스크롤하면 사라지는 글자) */
const grayWordSx = {
  display: 'inline-block',
  fontFamily: 'var(--font-display)',
  fontWeight: 800,
  fontSize: '0.62em',
  letterSpacing: '-0.03em',
  color: 'var(--graphite)',
  ...stretchUpSx(),
};

/**
 * RisingObjectsSection 컴포넌트
 * 섹션이 화면에 고정된 채로 스크롤하면, 웹디자이너의 작업 도구(와이어프레임 · 스마트폰 · 브라우저 · 레이어 · 노트북 …)가
 * 서로 다른 속도와 각도로 아래에서 위로 떠올라 지나갑니다. (참고: adcapsule.kr 메인의 오브젝트 섹션)
 * 가운데 큰 문장 중 회색 글자는 중간에 사라지고, 검정 글자만 남습니다.
 * '동작 줄이기'를 켜면 고정 · 움직임 없이 사물을 문장 주변에 흩어 놓은 정적인 화면을 보여줍니다.
 *
 * Props: 없음 (사물 위치 · 속도는 위의 OBJECTS 에서 수정)
 *
 * Example usage:
 * <RisingObjectsSection />
 */
function RisingObjectsSection() {
  const sectionRef = useRef(null);
  const objectRefs = useRef([]);
  const grayRefs = useRef([]);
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
      // 섹션이 화면 아래쪽에 들어올 때부터 고정이 풀릴 때까지를 0 → 1 로 봅니다.
      const travelled = viewport * LEAD_RATIO - section.getBoundingClientRect().top;
      const progress = clamp01(travelled / (viewport * (PIN_LENGTH_RATIO + LEAD_RATIO)));

      OBJECTS.forEach((object, index) => {
        const element = objectRefs.current[index];
        if (!element) return;
        const t = clamp01((progress - object.start) / object.span);
        // 화면 아래 바깥(시작) → 화면 위로 완전히 빠져나갈 때까지
        const distance = element.offsetTop + element.offsetHeight + 80;
        const angle = object.rotate[0] + (object.rotate[1] - object.rotate[0]) * t;
        element.style.transform = `translate3d(0, ${-distance * t}px, 0) rotate(${angle}deg)`;
      });

      const grayOpacity = 1 - clamp01((progress - GRAY_FADE.from) / (GRAY_FADE.to - GRAY_FADE.from));
      grayRefs.current.forEach((element) => { if (element) element.style.opacity = grayOpacity; });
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

  const setGrayRef = (index) => (element) => { grayRefs.current[index] = element; };

  const sentence = (
    <Box
      component="p"
      aria-label="Ideas into working screens."
      sx={{
        position: 'relative',
        zIndex: 1,
        m: 0,
        textAlign: 'center',
        fontSize: { xs: 'clamp(3.2rem, 15vw, 6rem)', md: 'clamp(5rem, 10vw, 10rem)' },
        lineHeight: 1.05,
        wordBreak: 'keep-all',
      }}
    >
      <Box component="span" aria-hidden sx={{ display: 'block' }}>
        <Box component="span" sx={ blackWordSx }>Ideas</Box>{ ' ' }
        <Box component="span" ref={ setGrayRef(0) } sx={ grayWordSx }>INTO</Box>
      </Box>
      <Box component="span" aria-hidden sx={{ display: 'block' }}>
        <Box component="span" ref={ setGrayRef(1) } sx={ grayWordSx }>WORKING</Box>
      </Box>
      <Box component="span" aria-hidden sx={{ display: 'block' }}>
        <Box component="span" sx={ blackWordSx }>Screens</Box>
        <Box component="span" sx={{ color: 'var(--signal)' }}>.</Box>
      </Box>
    </Box>
  );

  // '동작 줄이기': 사물을 문장 위아래에 정적으로 흩어 놓습니다.
  if (!isAnimated) {
    return (
      <Box component="section" aria-label="Ideas into working screens" sx={{ py: { xs: 4, md: 8 } }}>
        { sentence }
        <Box sx={{ mt: { xs: 4, md: 6 }, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-end', gap: { xs: 2, md: 4 } }}>
          { OBJECTS.map(({ id, Art, width, widthXs, rotate }) => (
            <Box key={ id } sx={{ width: { xs: `${widthXs * 0.6}vw`, md: `${width * 0.6}vw` }, transform: `rotate(${rotate[1]}deg)` }}>
              <Art />
            </Box>
          )) }
        </Box>
      </Box>
    );
  }

  return (
    <Box
      ref={ sectionRef }
      component="section"
      aria-label="Ideas into working screens"
      sx={{
        position: 'relative',
        // 콘텐츠 폭(1280px) 밖까지 화면 끝에서 끝으로 펼칩니다.
        width: '100vw',
        left: 'calc(50% - 50vw)',
        height: `calc(100vh * ${1 + PIN_LENGTH_RATIO})`,
      }}
    >
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        { sentence }

        {/* 사물: 화면 아래 바깥에서 출발합니다. 앞쪽 사물은 글자 위로 지나갑니다 */}
        { OBJECTS.map(({ id, Art, left, leftXs = left, width, widthXs, rotate }, index) => (
          <Box
            key={ id }
            ref={ (element) => { objectRefs.current[index] = element; } }
            sx={{
              position: 'absolute',
              // 기울어진 모서리가 미리 비치지 않도록 화면 아래에서 조금 더 떨어뜨려 둡니다.
              top: 'calc(100% + 8vw)',
              left: { xs: `${leftXs}%`, md: `${left}%` },
              zIndex: index % 3 === 0 ? 0 : 2,
              width: { xs: `${widthXs}vw`, md: `${width}vw` },
              transform: `rotate(${rotate[0]}deg)`,
              willChange: 'transform',
              filter: 'drop-shadow(0 18px 24px rgba(17, 17, 17, 0.12))',
            }}
          >
            <Art />
          </Box>
        )) }
      </Box>
    </Box>
  );
}

export default RisingObjectsSection;
