import { useCallback, useState } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { keyframes } from '@emotion/react';
import { stretchUpSx } from '../../../utils/stretch-text';
import { IntroLoader, ScatterRotatingWord, ScatterText, SeoulClock } from './hero-parts';
import HeroRevealCanvas from './hero-reveal-canvas';
import { INTRO_TOTAL, shouldPlayIntro } from './intro-timing';
import { NOW, PROFILE } from './profile-data';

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
  xs: 'clamp(2.2rem, min(calc((100vw - 2rem) / 6.6), calc((100vh - 20rem) / 8.3)), 6rem)',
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
 * - 윗줄: (01) 섹션 번호 · 서울 시각 / 가운데 축 오른쪽에 지금 상태(Open to work)
 * - 헤드라인: 'I · DESIGN / THE · [WEB→UI→UX] / THAT · WORKS.' 를 가운데 축 기준으로 엇갈려 배치하고,
 *   글자가 무작위 순서로 하나씩 또렷해지며 나타납니다. 바뀌는 단어도 글자가 흩어졌다 다시 모입니다.
 * - 아랫줄: 가는 선 위에 왼쪽 이름 · 가운데 축 오른쪽에 한 줄 소개와 스크롤 안내 (이름과 소개를 한 묶음으로)
 * - 마우스: 지나간 자리가 물감처럼 번지며 색이 반전됩니다(HeroRevealCanvas).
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

  return (
    <Box
      component="section"
      aria-labelledby="hero-title"
      sx={{
        position: 'relative',
        // 콘텐츠 폭 밖까지 화면 끝에서 끝으로 펼칩니다.
        width: '100vw',
        left: 'calc(50% - 50vw)',
        // 본문 영역의 위 여백을 없애 첫 화면이 메뉴 바로 아래에서 꼭 맞게 시작합니다.
        mt: { xs: -2, md: -3 },
        // 메뉴 아래 첫 화면을 꽉 채웁니다.
        minHeight: 'calc(100vh - var(--nav-height))',
        display: 'flex',
        overflow: 'hidden',
      }}
    >
      { isIntroPlaying && <IntroLoader onDone={ handleIntroDone } /> }
      <HeroRevealCanvas />

      <Box
        sx={{
          position: 'relative',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: { xs: 3, md: 2 },
          px: { xs: 2, sm: 3, md: 5 },
          pt: { xs: 2, md: 3 },
          pb: { xs: 3, md: 4 },
        }}
      >
        {/* 윗줄: 섹션 번호 · 시각 / 가운데 축 오른쪽에 지금 상태 */}
        <Box sx={{ ...axisGridSx, gap: { xs: 1.5, md: 0 }, ...enterSx(300) }}>
          <Stack spacing={ 0.5 } sx={ monoSx }>
            <span>(01) — Portfolio 2026</span>
            <SeoulClock />
          </Stack>
          { NOW.status && (
            <Box component="p" sx={{ m: 0, display: 'inline-flex', alignItems: 'center', alignSelf: 'start', gap: 1, ...monoSx, color: 'var(--ink)' }}>
              <Box component="span" aria-hidden sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'var(--signal)' }} />
              { NOW.status }
            </Box>
          ) }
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

        {/* 아랫줄: 가는 선 위에 이름(왼쪽) ↔ 한 줄 소개 + 스크롤 안내(가운데 축 오른쪽)를 한 줄로 묶습니다. */}
        <Box
          sx={{
            ...axisGridSx,
            gap: { xs: 2.5, md: 0 },
            alignItems: 'end',
            pt: { xs: 2, md: 2.5 },
            borderTop: '1px solid var(--ink)',
            ...enterSx(900),
          }}
        >
          <Box>
            <Typography sx={ monoSx }>{ PROFILE.role }</Typography>
            <Typography sx={{ mt: 0.75, fontWeight: 800, fontSize: { xs: '1.6rem', md: 'clamp(1.8rem, 2.4vw, 2.6rem)' }, lineHeight: 1.05, letterSpacing: '-0.03em' }}>
              { PROFILE.nameKo }
              <Box component="span" lang="en" sx={{ ml: 1.25, fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400, color: 'var(--graphite)' }}>
                { PROFILE.nameEn }
              </Box>
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 3 }}>
            <Typography
              sx={{
                maxWidth: 420,
                fontWeight: 500,
                fontSize: { xs: '0.95rem', md: '1rem' },
                lineHeight: 1.65,
                letterSpacing: '-0.01em',
                color: 'var(--ink)',
                wordBreak: 'keep-all',
              }}
            >
              { PROFILE.tagline }
            </Typography>
            <Typography aria-hidden sx={{ ...monoSx, flexShrink: 0, display: { xs: 'none', sm: 'block' } }}>(Scroll ↓)</Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default HeroSection;
