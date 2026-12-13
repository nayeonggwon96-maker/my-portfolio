import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { keyframes } from '@emotion/react';
import { useProjects } from '../../../hooks/use-projects';
import { useMotionAllowed } from '../../../hooks/use-motion-allowed';
import { stretchUpSx } from '../../../utils/stretch-text';
import FeaturedReel from './featured-reel';
import { IntroLoader, ScatterRotatingWord, ScatterText, SeoulClock } from './hero-parts';
import HeroRevealCanvas from './hero-reveal-canvas';
import { INTRO_TOTAL, shouldPlayIntro } from './intro-timing';
import { NOW, PROFILE } from './profile-data';

/** 화면에 고정된 채로 카드가 커지는 스크롤 길이 = 화면 높이 × 이 값 */
const PIN_RATIO = 1.5;
/** 고정 구간 중 이 비율까지 카드가 커지고, 나머지는 가득 찬 화면을 잠시 보여줍니다 */
const GROW_END = 0.8;
/** Featured work 카드의 프로젝트가 바뀌는 간격(ms) */
const SLIDE_INTERVAL = 3200;

/** 0~1 사이로 자릅니다 */
const clamp01 = (value) => Math.min(1, Math.max(0, value));
/** a → b 사이의 t 지점 */
const lerp = (a, b, t) => a + (b - a) * t;
/** 천천히 시작해서 빨라졌다가 천천히 멈춤 */
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** 나머지 요소가 살짝 늦게 나타나는 효과 */
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
`;

/** 작은 모노 레이블 글자 스타일 */
const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.75rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--graphite)',
};

/**
 * 헤드라인 글자 크기
 * - PC: 가운데 축을 기준으로 가장 긴 오른쪽 단어 'WORKS.' 가 오른쪽 절반에 꼭 맞는 크기. 화면이 낮으면 높이에 맞춰 줄입니다.
 * - 모바일: 단어마다 한 줄씩 지그재그로 놓이므로 'DESIGN' 이 화면 너비에 맞는 크기
 */
const HEADLINE_SIZE = {
  xs: 'clamp(2.2rem, min(calc((100vw - 2rem) / 6.6), calc((100vh - 26rem) / 8.3)), 6rem)',
  md: 'clamp(3rem, min(calc((100vw - 5rem) / 13.8), calc((100vh - 26rem) / 3.6)), 16rem)',
};

/** 화면 가운데 축을 기준으로 나뉘는 2칸 격자 (모바일은 1칸) */
const axisGridSx = {
  display: 'grid',
  // minmax(0, 1fr): 긴 단어가 있어도 칸 너비가 바뀌지 않아 축이 정확히 가운데에 고정됩니다.
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1fr)' },
};

/**
 * 헤드라인 한 줄 (가운데 축의 왼쪽 단어 + 오른쪽 단어)
 * @param {object} props
 * @param {React.ReactNode} props.left - 왼쪽 칸
 * @param {React.ReactNode} props.right - 오른쪽 칸
 * @param {'left'|'right'} props.leftAlign - PC 에서 왼쪽 단어를 어디에 붙일지
 */
function HeadlineRow({ left, right, leftAlign }) {
  return (
    <Box aria-hidden sx={ axisGridSx }>
      <Box sx={{ textAlign: { xs: 'left', md: leftAlign }, pr: { md: '0.3em' } }}>{ left }</Box>
      <Box sx={{ textAlign: { xs: 'right', md: 'left' } }}>{ right }</Box>
    </Box>
  );
}

/**
 * HeroSection 컴포넌트
 * Home 첫 화면입니다. (참고: 301lab.com 인트로)
 * - 첫 방문: 0% → 100% 로딩 화면 뒤에 등장 (다시 방문하면 생략)
 * - 윗줄: (01) 섹션 번호 · 서울 시각 / 가운데 축 오른쪽에 한 줄 소개
 * - 헤드라인: 'I · DESIGN / THE · [WEB→UI→UX] / THAT · WORKS.' 를 가운데 축 기준으로 엇갈려 배치하고,
 *   글자가 무작위 순서로 하나씩 또렷해지며 나타납니다. 바뀌는 단어도 글자가 흩어졌다 다시 모입니다.
 * - 아랫줄: 왼쪽 작은 Featured work 카드(프로젝트 화면이 바뀌는 쇼릴) · 오른쪽 이름과 상태
 * - 스크롤: 화면이 고정된 채로 Featured work 카드가 화면 전체 크기로 커지고, 큰 프로젝트 이름이 나타납니다.
 * - 마우스: 지나간 자리가 물감처럼 번지며 색이 반전됩니다(HeroRevealCanvas).
 * '동작 줄이기' 설정이면 고정 · 커지는 효과 없이 카드가 제자리에 있습니다.
 *
 * Props: 없음 (문구는 profile-data.js 의 PROFILE 에서 수정)
 *
 * Example usage:
 * <HeroSection />
 */
function HeroSection() {
  const [isIntroPlaying, setIsIntroPlaying] = useState(shouldPlayIntro);
  // 로딩 화면이 있으면 걷히는 시점에 맞춰 글자가 나타납니다. (처음 그릴 때 한 번만 결정)
  const [baseDelay] = useState(() => (isIntroPlaying ? INTRO_TOTAL - 250 : 100));
  const handleIntroDone = useCallback(() => setIsIntroPlaying(false), []);
  const isAnimated = useMotionAllowed();

  const { projects } = useProjects();
  const [slide, setSlide] = useState(0);
  const slideCount = projects.length;

  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const contentRef = useRef(null);
  const slotRef = useRef(null);
  const cardRef = useRef(null);
  const smallInfoRef = useRef(null);
  const bigInfoRef = useRef(null);

  // Featured work 쇼릴: 몇 초마다 다음 프로젝트로
  useEffect(() => {
    if (slideCount < 2 || !isAnimated) return undefined;
    const timer = window.setInterval(() => setSlide((index) => (index + 1) % slideCount), SLIDE_INTERVAL);
    return () => window.clearInterval(timer);
  }, [slideCount, isAnimated]);

  // 스크롤에 따라 카드를 작은 자리(slot) → 화면 전체로 키웁니다.
  // 첫 그림 전에 카드 위치를 잡아야 깜빡이지 않으므로 useLayoutEffect 를 씁니다.
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!isAnimated || !section) return undefined;

    let frameId = 0;
    const update = () => {
      frameId = 0;
      const stage = stageRef.current;
      const slot = slotRef.current;
      const card = cardRef.current;
      if (!stage || !slot || !card) return;

      const stickyTop = parseFloat(window.getComputedStyle(stage).top) || 0;
      const progress = clamp01((stickyTop - section.getBoundingClientRect().top) / (window.innerHeight * PIN_RATIO));
      const grow = easeInOutCubic(clamp01(progress / GROW_END));

      const stageRect = stage.getBoundingClientRect();
      const slotRect = slot.getBoundingClientRect();
      const left = lerp(slotRect.left - stageRect.left, 0, grow);
      const top = lerp(slotRect.top - stageRect.top, 0, grow);
      card.style.left = `${left}px`;
      card.style.top = `${top}px`;
      card.style.width = `${lerp(slotRect.width, stageRect.width, grow)}px`;
      card.style.height = `${lerp(slotRect.height, stageRect.height, grow)}px`;
      card.style.borderRadius = `${lerp(6, 0, grow)}px`;

      if (contentRef.current) contentRef.current.style.opacity = String(1 - clamp01(progress / 0.4));
      if (smallInfoRef.current) smallInfoRef.current.style.opacity = String(1 - clamp01(grow / 0.25));
      if (bigInfoRef.current) bigInfoRef.current.style.opacity = String(clamp01((grow - 0.75) / 0.25));
    };
    const requestUpdate = () => { if (!frameId) frameId = requestAnimationFrame(update); };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    // 글꼴 · 이미지가 늦게 와서 자리(slot)가 바뀌어도 다시 맞춥니다.
    const resizeObserver = new ResizeObserver(requestUpdate);
    if (stageRef.current) resizeObserver.observe(stageRef.current);
    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, [isAnimated]);

  const enterSx = (delay) => ({
    animation: `${fadeIn} 700ms cubic-bezier(0.22, 0.8, 0.24, 1) ${baseDelay + delay}ms both`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  });

  const { first, second, third } = PROFILE.heroLines;
  const rotatingWords = PROFILE.rotatingWords?.length ? PROFILE.rotatingWords : ['WEB'];
  const [thirdLeft, ...thirdRest] = third.split(' ');
  const headlineLabel = `${first.join(' ')} ${second} ${rotatingWords[0]} ${third}. ${PROFILE.role} ${PROFILE.nameKo}`;

  // 글자가 나타나는 순서를 줄마다 조금씩 늦춥니다.
  const letterDelay = (row) => baseDelay + row * 180;

  const reel = (
    <FeaturedReel
      ref={ cardRef }
      projects={ projects }
      slide={ slideCount ? slide % slideCount : 0 }
      smallInfoRef={ smallInfoRef }
      bigInfoRef={ bigInfoRef }
      sx={ isAnimated
        ? { position: 'absolute', zIndex: 2, ...enterSx(700) }
        : { position: 'absolute', inset: 0, borderRadius: '6px' } }
    />
  );

  return (
    <Box
      ref={ sectionRef }
      component="section"
      aria-labelledby="hero-title"
      sx={{
        position: 'relative',
        // 콘텐츠 폭 밖까지 화면 끝에서 끝으로 펼칩니다.
        width: '100vw',
        left: 'calc(50% - 50vw)',
        // 본문 영역의 위 여백을 없애 첫 화면이 메뉴 바로 아래에서 꼭 맞게 시작합니다.
        mt: { xs: -2, md: -3 },
        // 고정된 화면 + 카드가 커지는 동안 스크롤할 길이
        height: isAnimated ? `calc(100vh - var(--nav-height) + ${PIN_RATIO * 100}vh)` : 'auto',
      }}
    >
      <Box
        ref={ stageRef }
        sx={{
          position: isAnimated ? 'sticky' : 'relative',
          top: 'var(--nav-height)',
          height: isAnimated ? 'calc(100vh - var(--nav-height))' : 'auto',
          minHeight: isAnimated ? 0 : 'calc(100vh - var(--nav-height))',
          overflow: 'hidden',
        }}
      >
        { isIntroPlaying && <IntroLoader onDone={ handleIntroDone } /> }
        <HeroRevealCanvas />

        <Box
          ref={ contentRef }
          sx={{
            position: 'relative',
            height: '100%',
            minHeight: 'inherit',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: { xs: 3, md: 2 },
            px: { xs: 2, sm: 3, md: 5 },
            pt: { xs: 2, md: 3 },
            pb: { xs: 3, md: 4 },
          }}
        >
          {/* 윗줄: 섹션 번호 · 시각 / 가운데 축 오른쪽에 한 줄 소개 */}
          <Box sx={{ ...axisGridSx, gap: { xs: 2, md: 0 }, ...enterSx(300) }}>
            <Stack spacing={ 0.5 } sx={ monoSx }>
              <span>(01) — Portfolio 2026</span>
              <SeoulClock />
            </Stack>
            <Typography
              sx={{
                maxWidth: 400,
                fontWeight: 600,
                fontSize: { xs: '1rem', md: '1.05rem' },
                lineHeight: 1.65,
                letterSpacing: '-0.01em',
                color: 'var(--ink)',
                wordBreak: 'keep-all',
              }}
            >
              { PROFILE.tagline }
            </Typography>
          </Box>

          {/* 큰 헤드라인: 가운데 축을 기준으로 엇갈린 세 줄 */}
          <Typography
            id="hero-title"
            component="h1"
            aria-label={ headlineLabel }
            sx={{
              m: 0,
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: HEADLINE_SIZE,
              lineHeight: 0.92,
              letterSpacing: '-0.045em',
              whiteSpace: 'nowrap',
              color: 'var(--ink)',
              ...stretchUpSx({ lineHeight: 0.92, lines: 3 }),
              // 모바일은 단어마다 한 줄씩(6줄)이라 늘어난 만큼 위 여백도 두 배로 둡니다.
              pt: { xs: stretchUpSx({ lineHeight: 0.92, lines: 6 }).paddingTop, md: stretchUpSx({ lineHeight: 0.92, lines: 3 }).paddingTop },
            }}
          >
            <HeadlineRow
              leftAlign="left"
              left={ <ScatterText text={ first[0] } delay={ letterDelay(0) } /> }
              right={ <ScatterText text={ first[1] } delay={ letterDelay(0) } /> }
            />
            <HeadlineRow
              leftAlign="right"
              left={ <ScatterText text={ second } delay={ letterDelay(1) } /> }
              right={ <ScatterRotatingWord words={ rotatingWords } startDelay={ letterDelay(1) } /> }
            />
            <HeadlineRow
              leftAlign="right"
              left={ <ScatterText text={ thirdLeft } delay={ letterDelay(2) } /> }
              right={ (
                <>
                  <ScatterText text={ thirdRest.join(' ') } delay={ letterDelay(2) } />
                  <Box component="span" sx={{ color: 'var(--signal)', ...enterSx(1400) }}>.</Box>
                </>
              ) }
            />
          </Typography>

          {/* 아랫줄: Featured work 카드 자리 · 이름과 상태 */}
          {/* 모바일에서도 카드와 이름을 나란히 두어 첫 화면 안에 들어오게 합니다 */}
          <Box sx={{ ...axisGridSx, gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: { xs: 2, md: 0 }, alignItems: 'end' }}>
            <Box
              ref={ slotRef }
              sx={{
                position: 'relative',
                width: { xs: '100%', md: 'clamp(220px, 22vw, 460px)' },
                aspectRatio: '16 / 10',
              }}
            >
              {/* 움직임을 쓰지 않을 때만 카드가 이 자리 안에 그려집니다 */}
              { !isAnimated && reel }
            </Box>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-end', gap: 2, ...enterSx(900) }}>
              <Box>
                <Typography sx={ monoSx }>{ PROFILE.role }</Typography>
                <Typography sx={{ mt: 0.5, fontWeight: 800, fontSize: { xs: '1.4rem', md: '1.8rem' }, lineHeight: 1.1, letterSpacing: '-0.03em' }}>
                  { PROFILE.nameKo }
                  <Box component="span" lang="en" sx={{ display: { xs: 'block', sm: 'inline' }, ml: { sm: 1 }, fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400, color: 'var(--graphite)' }}>
                    { PROFILE.nameEn }
                  </Box>
                </Typography>
                { NOW.status && (
                  <Box component="p" sx={{ m: 0, mt: 1, display: 'inline-flex', alignItems: 'center', gap: 1, ...monoSx, color: 'var(--ink)' }}>
                    <Box component="span" aria-hidden sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'var(--signal)' }} />
                    { NOW.status }
                  </Box>
                ) }
              </Box>
              <Typography aria-hidden sx={{ ...monoSx, display: { xs: 'none', sm: 'block' } }}>(Scroll ↓)</Typography>
            </Stack>
          </Box>
        </Box>

        {/* 움직임을 쓸 때: 카드가 무대 위에 떠 있고, 스크롤에 따라 크기 · 위치가 바뀝니다 */}
        { isAnimated && reel }
      </Box>
    </Box>
  );
}

export default HeroSection;
