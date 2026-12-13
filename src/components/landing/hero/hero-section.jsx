import { useCallback, useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { keyframes } from '@emotion/react';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import { primaryButtonSx, secondaryButtonSx } from '../../projects/project-button-styles';
import { useProjects } from '../../../hooks/use-projects';
import { SNS_LINKS } from '../contact/contact-data';
import { IntroLoader, KeywordMarquee, RotatingWord, SeoulClock } from './hero-parts';
import HeroRevealCanvas from './hero-reveal-canvas';
import { INTRO_TOTAL, shouldPlayIntro } from './intro-timing';
import { NOW, PROFILE } from './profile-data';

/** GitHub 주소 (Contact 의 SNS 링크와 같은 값을 씁니다) */
const GITHUB = SNS_LINKS.find((link) => link.id === 'github');

/** 마우스 번짐 효과가 켜지는 환경 (HeroRevealCanvas 와 같은 조건 + 넓은 화면) — 이때만 안내 문구를 보여줍니다 */
const POINTER_MEDIA = '@media (min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
import { stretchUpSx } from '../../../utils/stretch-text';

/** 헤드라인 한 줄이 가림막 아래에서 위로 올라오는 효과 */
const lineRise = keyframes`
  from { transform: translateY(105%); }
  to { transform: translateY(0); }
`;

/** 안내 점 깜빡임 */
const blink = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.2; }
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
 * 같은 페이지의 섹션(id)으로 부드럽게 스크롤합니다.
 * HashRouter 는 주소의 # 을 페이지 이동에 쓰기 때문에 <a href="#works"> 대신 직접 스크롤합니다.
 * @param {string} id - 'works' · 'contact'
 */
function scrollToSection(id) {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
}

/**
 * HeroSection 컴포넌트
 * Home 첫 화면입니다. 301lab 처럼 화면을 채우는 임팩트형 헤드라인을 모노톤으로 보여줍니다.
 * - 첫 방문: 0% → 100% 로딩 화면 뒤에 등장 (다시 방문하면 생략)
 * - 윗줄: (01) 섹션 번호 · 서울 현재 시각
 * - 가운데: 'I DESIGN. / THE WEB.' (두 번째 줄은 외곽선 글씨, 마지막 단어가 WEB → UI → UX 로 바뀝니다)
 * - 헤드라인 바로 아래: 한 줄 소개 (누구인지 · 무엇을 하는지)
 * - 아랫줄: 이름 + Open to work · 증거(배포한 서비스 수 · 사용 기술) · 버튼(대표 작업 · GitHub · 이력서) → 흐르는 키워드 띠
 * - 인터랙션: 마우스가 지나간 자리가 물감처럼 번지며 색이 반전되고(HeroRevealCanvas),
 *   두 번째 줄 마지막 단어가 몇 초마다 바뀝니다(RotatingWord).
 *   마우스를 처음 움직이기 전까지 윗줄에 'Move your mouse' 안내가 깜빡입니다.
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
  // 마우스를 한 번이라도 움직였는지 (움직이면 안내 문구를 숨깁니다)
  const [hasMovedMouse, setHasMovedMouse] = useState(false);
  const handlePointerMove = useCallback((event) => {
    if (event.pointerType === 'mouse') setHasMovedMouse(true);
  }, []);
  const { projects } = useProjects();
  const shippedCount = projects.length;

  const enterSx = (delay) => ({
    animation: `${fadeIn} 700ms cubic-bezier(0.22, 0.8, 0.24, 1) ${baseDelay + delay}ms both`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  });

  const [firstLine, secondLine] = PROFILE.headline;
  // 두 번째 줄을 '앞부분 + 바뀌는 단어'로 나눕니다. (예: 'THE ' + WEB/UI/UX)
  const secondLinePrefix = secondLine.slice(0, secondLine.lastIndexOf(' ') + 1);
  const rotatingWords = PROFILE.rotatingWords?.length ? PROFILE.rotatingWords : [secondLine.slice(secondLinePrefix.length)];

  return (
    <Box
      component="section"
      aria-labelledby="hero-title"
      onPointerMove={ hasMovedMouse ? undefined : handlePointerMove }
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
        {/* 숨은 인터랙션 안내 — 마우스가 있는 PC 에서만, 한 번 움직이면 사라집니다 */}
        <Box
          component="span"
          aria-hidden
          sx={{
            display: 'none',
            [POINTER_MEDIA]: { display: 'inline-flex' },
            alignItems: 'center',
            gap: 1,
            color: 'var(--ink)',
            opacity: hasMovedMouse ? 0 : 1,
            transition: 'opacity 600ms ease',
          }}
        >
          <Box
            component="span"
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: 'var(--signal)',
              animation: `${blink} 1.4s ease-in-out infinite`,
            }}
          />
          Move your mouse — 잉크를 번져 보세요
        </Box>
        <SeoulClock />
      </Stack>

      {/* 임팩트 헤드라인 + 바로 아래 한 줄 소개 */}
      <Box>
        <Typography
          id="hero-title"
          component="h1"
          aria-label={ `${PROFILE.headline.join('. ')}. ${PROFILE.role} ${PROFILE.nameKo}` }
          sx={{
            m: 0,
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            // 헤드라인이 화면 너비를 꽉 채우도록 크기를 정합니다.
            // (화면 너비 - 좌우 여백) ÷ 8.4 : 가장 긴 줄 'THE WEB.' 이 한 줄에 딱 맞는 비율
            fontSize: 'clamp(2.4rem, calc((100vw - 6rem) / 8.4), 18rem)',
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
                    // 종이색으로 채우고 선을 '먼저' 그리면(paint-order), 글자끼리 · 글자 안에서 겹친 선이 채움에 가려져 깔끔합니다.
                    // 선의 안쪽 절반이 가려지므로 굵기는 두 배로 줍니다.
                    color: 'var(--paper)',
                    WebkitTextStroke: { xs: '3px var(--ink)', md: '5px var(--ink)' },
                    paintOrder: 'stroke fill',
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
        <Typography
          sx={{
            mt: { xs: 2.5, md: 4 },
            maxWidth: 680,
            fontWeight: 600,
            fontSize: { xs: '1.15rem', md: '1.5rem' },
            lineHeight: 1.55,
            letterSpacing: '-0.02em',
            color: 'var(--ink)',
            wordBreak: 'keep-all',
            ...enterSx(450),
          }}
        >
          { PROFILE.tagline }
        </Typography>
      </Box>

      {/* 아랫줄: 이름 + Open to work · 증거 · 버튼 */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '4fr 4fr 4fr' },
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
          { NOW.status && (
            <Box
              component="button"
              type="button"
              onClick={ () => scrollToSection('contact') }
              aria-label={ `${NOW.status} — 연락하기로 이동` }
              sx={{
                mt: 1.25,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: 1.5,
                py: 0.5,
                border: '1px solid var(--ink)',
                borderRadius: 999,
                bgcolor: 'transparent',
                cursor: 'pointer',
                ...monoSx,
                color: 'var(--ink)',
                transition: 'background-color 200ms ease, color 200ms ease',
                '&:hover, &:focus-visible': { bgcolor: 'var(--ink)', color: 'var(--paper)' },
              }}
            >
              <Box component="span" aria-hidden sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'var(--signal)' }} />
              { NOW.status }
            </Box>
          ) }
        </Box>

        {/* 증거: 실제로 배포한 서비스 수 + 쓰는 기술 */}
        <Box>
          <Typography sx={ monoSx }>
            { shippedCount > 0 ? `Shipped ${String(shippedCount).padStart(2, '0')} services · Built with` : 'Built with' }
          </Typography>
          <Box component="ul" aria-label="사용 기술" sx={{ m: 0, mt: 1, p: 0, listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            { PROFILE.stack.map((tech) => (
              <Box
                component="li"
                key={ tech }
                sx={{ px: 1.25, py: 0.4, border: '1px solid var(--line)', borderRadius: 999, fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--ink)' }}
              >
                { tech }
              </Box>
            )) }
          </Box>
        </Box>

        {/* 버튼: 홈의 대표 작업으로 · GitHub · (있으면) 이력서 */}
        <Stack direction="row" spacing={ 1 } useFlexGap sx={{ flexWrap: 'wrap', justifyContent: { md: 'flex-end' } }}>
          <Button onClick={ () => scrollToSection('works') } endIcon={ <ArrowDownwardRoundedIcon /> } sx={ primaryButtonSx }>
            대표 작업 보기
          </Button>
          { GITHUB && (
            <Button component="a" href={ GITHUB.href } target="_blank" rel="noopener noreferrer" endIcon={ <ArrowOutwardRoundedIcon /> } sx={ secondaryButtonSx }>
              GitHub
            </Button>
          ) }
          { PROFILE.resume && (
            <Button component="a" href={ `${import.meta.env.BASE_URL}${PROFILE.resume}` } target="_blank" rel="noopener noreferrer" sx={ secondaryButtonSx }>
              이력서
            </Button>
          ) }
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
