import { useCallback, useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { keyframes } from '@emotion/react';
import { Link as RouterLink } from 'react-router-dom';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import { primaryButtonSx, secondaryButtonSx } from '../../projects/project-button-styles';
import { IntroLoader, KeywordMarquee, RotatingWord, SeoulClock } from './hero-parts';
import HeroRevealCanvas from './hero-reveal-canvas';
import { INTRO_TOTAL, shouldPlayIntro } from './intro-timing';
import { PROFILE } from './profile-data';
import { stretchUpSx } from '../../../utils/stretch-text';

/** 헤드라인 한 줄이 가림막 아래에서 위로 올라오는 효과 */
const lineRise = keyframes`
  from { transform: translateY(105%); }
  to { transform: translateY(0); }
`;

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
 * 같은 페이지의 Contact 섹션으로 부드럽게 스크롤합니다.
 * HashRouter 는 주소의 # 을 페이지 이동에 쓰기 때문에 <a href="#contact"> 대신 직접 스크롤합니다.
 */
function scrollToContact() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('contact')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
}

/**
 * HeroSection 컴포넌트
 * Home 첫 화면입니다. 301lab 처럼 화면을 채우는 임팩트형 헤드라인을 모노톤으로 보여줍니다.
 * - 첫 방문: 0% → 100% 로딩 화면 뒤에 등장 (다시 방문하면 생략)
 * - 윗줄: (01) 섹션 번호 · 서울 현재 시각
 * - 가운데: 'I DESIGN. / I BUILD.' (두 번째 줄은 외곽선 글씨)
 * - 아랫줄: 이름 · 한 줄 소개 · 버튼 → 흐르는 키워드 띠
 * - 인터랙션: 마우스가 지나간 자리가 물감처럼 번지며 색이 반전되고(HeroRevealCanvas),
 *   두 번째 줄 마지막 단어가 몇 초마다 바뀝니다(RotatingWord).
 *
 * Props: 없음 (문구는 profile-data.js 의 PROFILE 에서 수정)
 *
 * Example usage:
 * <HeroSection />
 */
function HeroSection() {
  const [isIntroPlaying, setIsIntroPlaying] = useState(shouldPlayIntro);
  // 로딩 화면이 있으면 걷히는 시점에 맞춰 헤드라인이 올라옵니다. (컴포넌트가 처음 그려질 때 한 번만 결정)
  const [baseDelay] = useState(() => (isIntroPlaying ? INTRO_TOTAL - 250 : 100));
  const handleIntroDone = useCallback(() => setIsIntroPlaying(false), []);

  const enterSx = (delay) => ({
    animation: `${fadeIn} 700ms cubic-bezier(0.22, 0.8, 0.24, 1) ${baseDelay + delay}ms both`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  });

  const [firstLine, secondLine] = PROFILE.headline;
  // 두 번째 줄을 '앞부분 + 바뀌는 단어'로 나눕니다. (예: 'I ' + BUILD/CODE/SHIP)
  const secondLinePrefix = secondLine.slice(0, secondLine.lastIndexOf(' ') + 1);
  const rotatingWords = PROFILE.rotatingWords?.length ? PROFILE.rotatingWords : [secondLine.slice(secondLinePrefix.length)];

  return (
    <Box
      component="section"
      aria-labelledby="hero-title"
      sx={{
        minHeight: { md: 'calc(100vh - var(--nav-height) - 48px)' },
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: { xs: 5, md: 4 },
        pt: { xs: 1, md: 2 },
        position: 'relative',
      }}
    >
      { isIntroPlaying && <IntroLoader onDone={ handleIntroDone } /> }
      <HeroRevealCanvas />

      {/* 윗줄 */}
      <Stack direction="row" sx={{ justifyContent: 'space-between', ...monoSx, ...enterSx(300) }}>
        <span>(01) — Portfolio 2026</span>
        <SeoulClock />
      </Stack>

      {/* 임팩트 헤드라인 */}
      <Typography
        id="hero-title"
        component="h1"
        aria-label={ `${PROFILE.headline.join('. ')}. ${PROFILE.role} ${PROFILE.nameKo}` }
        sx={{
          m: 0,
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          // Syne 는 글자 폭이 넓어서 화면 너비(vw) 기준으로 크기를 정하고, 줄이 넘어가지 않게 합니다.
          fontSize: 'clamp(2.4rem, 10vw, 9.5rem)',
          lineHeight: 0.95,
          whiteSpace: 'nowrap',
          letterSpacing: '-0.045em',
          color: 'var(--ink)',
          // 두 줄짜리 헤드라인을 위로 늘립니다 (한 줄 = lineHeight 0.95 + 아래 여백 0.04em)
          ...stretchUpSx({ lineHeight: 0.99, lines: 2 }),
        }}
      >
        { [firstLine, secondLine].map((line, index) => (
          <Box key={ line } aria-hidden component="span" sx={{ display: 'block', overflow: 'hidden', pb: '0.04em' }}>
            <Box
              component="span"
              sx={{
                display: 'inline-block',
                animation: `${lineRise} 900ms cubic-bezier(0.22, 0.8, 0.24, 1) ${baseDelay + index * 140}ms both`,
                '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                // 두 번째 줄은 속이 빈 외곽선 글씨로 "만든다"를 강조합니다.
                ...(index === 1 && {
                  color: 'transparent',
                  WebkitTextStroke: { xs: '1.5px var(--ink)', md: '2.5px var(--ink)' },
                }),
              }}
            >
              { index === 1 ? (
                <>
                  { secondLinePrefix }
                  <RotatingWord words={ rotatingWords } startDelay={ baseDelay + 1200 } />
                </>
              ) : line }
              <Box component="span" sx={{ color: index === 1 ? 'var(--signal)' : 'inherit', WebkitTextStroke: 0 }}>.</Box>
            </Box>
          </Box>
        )) }
      </Typography>

      {/* 아랫줄: 이름 · 소개 · 버튼 */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '4fr 5fr 3fr' },
          gap: { xs: 3, md: 4 },
          alignItems: 'end',
          ...enterSx(450),
        }}
      >
        <Box>
          <Typography sx={ monoSx }>{ PROFILE.role }</Typography>
          <Typography sx={{ mt: 0.5, fontWeight: 800, fontSize: { xs: '1.8rem', md: '2.2rem' }, lineHeight: 1.1, letterSpacing: '-0.03em' }}>
            { PROFILE.nameKo }
            <Box component="span" lang="en" sx={{ ml: 1.25, fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400, color: 'var(--graphite)' }}>
              { PROFILE.nameEn }
            </Box>
          </Typography>
        </Box>

        <Typography sx={{ fontSize: { xs: '1.05rem', md: '1.2rem' }, lineHeight: 1.6, color: 'var(--ink)', maxWidth: 520 }}>
          { PROFILE.tagline }
        </Typography>

        <Stack direction="row" spacing={ 1 } sx={{ justifyContent: { md: 'flex-end' } }}>
          <Button component={ RouterLink } to="/projects" endIcon={ <ArrowOutwardRoundedIcon /> } sx={ primaryButtonSx }>
            Works
          </Button>
          <Button onClick={ scrollToContact } sx={ secondaryButtonSx }>
            Contact
          </Button>
        </Stack>
      </Box>

      <Box sx={ enterSx(600) }>
        <KeywordMarquee keywords={ PROFILE.keywords } />
        <Typography sx={{ ...monoSx, mt: 1.5, textAlign: 'right' }}>(Scroll ↓)</Typography>
      </Box>
    </Box>
  );
}

export default HeroSection;
