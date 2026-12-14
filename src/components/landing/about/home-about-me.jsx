import { memo, useLayoutEffect, useRef } from 'react';
import { Avatar, Box, Typography, useMediaQuery } from '@mui/material';
import { useHomeData } from '../../../hooks/use-portfolio';
import { useMotionAllowed } from '../../../hooks/use-motion-allowed';
import { getPublicAsset } from '../../about/about-me-data';

/** 화면에 고정된 채로 스크롤하는 길이 = 화면 높이 × 이 값 */
const PIN_RATIO = 3;

/** 고정 장면을 켤 화면 크기 (작은 화면은 차례로 쌓아서 보여줍니다) */
const PIN_QUERY = '(min-width: 900px) and (min-height: 640px)';

/**
 * ✏️ 장면 순서 (전체 진행률 0~1 기준, 참고: adcapsule.kr 의 ABOUT US)
 * 진행률은 섹션 윗변이 화면 아래에 닿을 때 0, 고정이 풀릴 때 1 입니다.
 * (섹션 윗변이 화면 맨 위에 닿는 시점 = 1 / (1 + PIN_RATIO) = 0.25)
 */
const TIMELINE = {
  split: [0.27, 0.45], // 'ABOUT' 은 왼쪽 위로, 'ME' 는 오른쪽 아래로 갈라짐
  profile: [0.4, 0.52], // 가운데 프로필 카드가 나타남
  cardStart: 0.5, // 01 카드가 나타나기 시작하는 시점
  cardGap: 0.08, // 다음 카드가 늦게 나타나는 간격
  cardLength: 0.1, // 카드 하나가 다 나타나는 데 걸리는 길이
};

/** 갈라진 뒤 큰 글자가 가는 자리 (가운데 기준 이동 거리) */
const SPLIT_TO = {
  about: { x: '-14vw', y: '-28vh' },
  me: { x: '13vw', y: '29vh' },
};

/** 0~1 사이로 자릅니다 */
const clamp01 = (value) => Math.min(1, Math.max(0, value));
/** 진행률이 [from, to] 구간에서 어디쯤인지 0~1 로 */
const phase = (progress, [from, to]) => clamp01((progress - from) / (to - from));
/** 빠르게 시작해서 천천히 멈춤 */
const easeOutCubic = (t) => 1 - (1 - t) ** 3;
/** 천천히 시작해서 천천히 멈춤 */
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** 작은 모노 레이블 글자 스타일 */
const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.72rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--graphite)',
};

/** 이름 옆 상태 점 (부드럽게 퍼지는 분홍 점) */
const statusDotSx = {
  width: 8,
  height: 8,
  borderRadius: '50%',
  bgcolor: 'var(--signal)',
  flexShrink: 0,
  animation: 'profile-pulse 2s ease-out infinite',
  '@keyframes profile-pulse': {
    '0%': { boxShadow: '0 0 0 0 rgba(255, 95, 162, 0.5)' },
    '70%, 100%': { boxShadow: '0 0 0 8px rgba(255, 95, 162, 0)' },
  },
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
};

/** 반투명 유리 상자 — 뒤에 있는 큰 글자가 흐리게 비칩니다 */
const glassSx = {
  position: 'relative',
  border: '1px solid var(--ink)',
  bgcolor: 'color-mix(in srgb, var(--paper) 55%, transparent)',
  backdropFilter: 'blur(14px)',
  WebkitBackdropFilter: 'blur(14px)',
};

/** 큰 세리프 글자 ('ABOUT' · 'ME') */
const bigWordSx = {
  display: 'inline-block',
  fontFamily: 'var(--font-serif)',
  fontWeight: 400,
  lineHeight: 0.9,
  letterSpacing: '-0.02em',
  color: 'var(--ink)',
  whiteSpace: 'nowrap',
};

/**
 * 상자 맨 위 머리줄: ● 레이블 ● + 아래 가는 선
 * @param {{ label: string }} props
 */
function CardHeader({ label }) {
  return (
    <Box sx={{ mx: { xs: 2, md: 2.25 }, pt: { xs: 1.5, md: 1.75 }, pb: { xs: 1.25, md: 1.5 }, borderBottom: '1px solid var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
      <Box component="span" aria-hidden sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: 'var(--ink)' }} />
      <Box component="span" sx={{ ...monoSx, fontWeight: 600, color: 'var(--ink)' }}>{ label }</Box>
      <Box component="span" aria-hidden sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: 'var(--ink)' }} />
    </Box>
  );
}

/**
 * HomeAboutMe 컴포넌트
 * Home About 섹션의 프로필입니다. (참고: adcapsule.kr 의 ABOUT US 장면)
 * 화면이 고정된 채로 스크롤하면 아래 순서로 흘러갑니다.
 * 1. 큰 세리프 'ABOUT ME' 가 한 줄로 올라옵니다.
 * 2. 'ABOUT' 은 왼쪽 위로, 'ME' 는 오른쪽 아래로 갈라집니다.
 * 3. 가운데에 프로필 유리 상자(사진 · 이름 · 상태 · 한 문장 · 역할 알약)가 나타납니다.
 * 4. 바로 아래에 Now 01 · 02 · 03 유리 상자가 하나씩 차례로 나타납니다.
 * 작은 화면이나 '동작 줄이기' 설정이면 고정 · 움직임 없이 같은 내용을 차례로 쌓아 보여줍니다.
 * 이름 · 사진 · 기본 정보는 useHomeData() (PortfolioContext) 에서 받아서 About 탭에서 고치면 바로 바뀝니다.
 *
 * Props:
 * @param {object} now - { status, headline: { lines, em }, items: [{ id, label, text }] } [Required]
 * @param {string} nameEn - 영문 이름 [Optional]
 *
 * Example usage:
 * <HomeAboutMe now={ NOW } nameEn="Nayeong Kwon" />
 */
function HomeAboutMe({ now, nameEn = '' }) {
  const { basicInfo } = useHomeData();
  const facts = [basicInfo.major, basicInfo.experience, basicInfo.education].filter(Boolean);
  const isMotionAllowed = useMotionAllowed();
  const isWide = useMediaQuery(PIN_QUERY, { noSsr: true });
  const isPinned = isMotionAllowed && isWide;

  const sectionRef = useRef(null);
  const aboutRef = useRef(null);
  const meRef = useRef(null);
  const profileRef = useRef(null);
  const cardRefs = useRef([]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!isPinned || !section) return undefined;

    let frameId = 0;
    const update = () => {
      frameId = 0;
      const travelled = window.innerHeight - section.getBoundingClientRect().top;
      const progress = clamp01(travelled / section.offsetHeight);

      // 1~2. 큰 글자가 갈라집니다.
      const split = easeInOutCubic(phase(progress, TIMELINE.split));
      if (aboutRef.current) {
        aboutRef.current.style.transform = `translate3d(calc(${SPLIT_TO.about.x} * ${split}), calc(${SPLIT_TO.about.y} * ${split}), 0)`;
      }
      if (meRef.current) {
        meRef.current.style.transform = `translate3d(calc(${SPLIT_TO.me.x} * ${split}), calc(${SPLIT_TO.me.y} * ${split}), 0)`;
      }

      // 3. 프로필 상자
      const profileIn = easeOutCubic(phase(progress, TIMELINE.profile));
      if (profileRef.current) {
        profileRef.current.style.opacity = String(profileIn);
        profileRef.current.style.transform = `translate3d(0, ${(1 - profileIn) * 40}px, 0) scale(${0.96 + profileIn * 0.04})`;
      }

      // 4. 01 · 02 · 03 상자가 차례로
      cardRefs.current.forEach((element, index) => {
        if (!element) return;
        const from = TIMELINE.cardStart + index * TIMELINE.cardGap;
        const cardIn = easeOutCubic(phase(progress, [from, from + TIMELINE.cardLength]));
        element.style.opacity = String(cardIn);
        element.style.transform = `translate3d(0, ${(1 - cardIn) * 70}px, 0)`;
      });
    };
    const requestUpdate = () => { if (!frameId) frameId = requestAnimationFrame(update); };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, [isPinned]);

  /** 가운데 프로필 상자 */
  const profileCard = (
    <Box ref={ profileRef } component="aside" aria-label="기본 정보" sx={{ ...glassSx, width: '100%', maxWidth: 640, mx: 'auto', opacity: isPinned ? 0 : 1 }}>
      <CardHeader label="Profile" />
      <Box sx={{ px: { xs: 2.5, md: 3.5 }, pt: { xs: 2.5, md: 'clamp(16px, 2.6vh, 28px)' }, pb: { xs: 3, md: 'clamp(18px, 3vh, 32px)' }, textAlign: 'center' }}>
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.75, textAlign: 'left' }}>
          <Avatar
            src={ getPublicAsset(basicInfo.photo) }
            alt={ `${basicInfo.name} 프로필 캐릭터` }
            sx={{ width: { xs: 56, md: 60 }, height: { xs: 56, md: 60 }, border: '1px solid var(--ink)', bgcolor: 'var(--paper-deep)' }}
          />
          <Box>
            <Typography component="p" sx={{ fontWeight: 800, fontSize: { xs: '1.1rem', md: '1.2rem' }, letterSpacing: '-0.02em' }}>
              { basicInfo.name }
              { nameEn && (
                <Box component="span" sx={{ ml: 1, fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400, color: 'var(--graphite)' }}>
                  { nameEn }
                </Box>
              ) }
            </Typography>
            { now.status && (
              <Box sx={{ ...monoSx, mt: 0.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box component="span" aria-hidden sx={ statusDotSx } />
                { now.status }
              </Box>
            ) }
          </Box>
        </Box>

        { now.headline && (
          <Typography
            component="p"
            sx={{
              mt: { xs: 2.5, md: 'clamp(12px, 2.2vh, 24px)' },
              fontWeight: 800,
              fontSize: { xs: 'clamp(1.5rem, 6.6vw, 2rem)', md: 'clamp(1.5rem, min(2.3vw, 3.6vh), 2.5rem)' },
              lineHeight: 1.18,
              letterSpacing: '-0.035em',
              wordBreak: 'keep-all',
            }}
          >
            { now.headline.lines.map((line) => (
              <Box key={ line } component="span" sx={{ display: 'block' }}>{ line }</Box>
            )) }
            <Box component="span" sx={{ display: 'block', fontWeight: 300, letterSpacing: '-0.04em', color: 'var(--graphite)' }}>
              { now.headline.em }
            </Box>
          </Typography>
        ) }

        { facts.length > 0 && (
          <Box component="ul" aria-label="역할 · 경력 · 학력" sx={{ m: 0, mt: { xs: 2, md: 'clamp(10px, 2vh, 20px)' }, p: 0, listStyle: 'none', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1 }}>
            { facts.map((fact) => (
              <Box key={ fact } component="li" sx={{ px: 1.5, py: 0.6, border: '1px solid var(--line)', borderRadius: 999, fontSize: '0.85rem', bgcolor: 'var(--paper)' }}>
                { fact }
              </Box>
            )) }
          </Box>
        ) }
      </Box>
    </Box>
  );

  /** 프로필 바로 아래 Now 01 · 02 · 03 상자 */
  const nowCards = (
    <Box
      component="ol"
      aria-label="요즘 나의 상태"
      sx={{
        m: 0,
        p: 0,
        listStyle: 'none',
        width: '100%',
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: `repeat(${now.items.length}, minmax(0, 1fr))` },
        gap: { xs: 1.5, md: 2 },
      }}
    >
      { now.items.map((item, index) => (
        <Box
          key={ item.id }
          ref={ (element) => { cardRefs.current[index] = element; } }
          component="li"
          sx={{ ...glassSx, display: 'flex', flexDirection: 'column', opacity: isPinned ? 0 : 1 }}
        >
          <CardHeader label={ item.label } />
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', px: { xs: 2, md: 2.25 } }}>
            <Box
              component="span"
              aria-hidden
              sx={{
                mt: { xs: 1.5, md: 'clamp(8px, 1.8vh, 20px)' },
                fontFamily: 'var(--font-serif)',
                fontSize: { xs: '3.4rem', md: 'clamp(3rem, min(5vw, 9vh), 5.6rem)' },
                lineHeight: 1,
                letterSpacing: '-0.02em',
                color: 'var(--ink)',
              }}
            >
              { String(index + 1).padStart(2, '0') }
              <Box component="span" sx={{ color: 'var(--signal)' }}>.</Box>
            </Box>
            <Typography
              sx={{
                mt: { xs: 1.25, md: 'clamp(6px, 1.4vh, 14px)' },
                mb: { xs: 2, md: 'clamp(12px, 2.4vh, 24px)' },
                pt: { xs: 1.25, md: 'clamp(8px, 1.6vh, 14px)' },
                width: '100%',
                borderTop: '1px solid var(--ink)',
                fontSize: { xs: '0.92rem', md: '0.9rem' },
                lineHeight: 1.6,
                color: 'var(--ink)',
                wordBreak: 'keep-all',
              }}
            >
              { item.text }
            </Typography>
          </Box>
        </Box>
      )) }
    </Box>
  );

  // 작은 화면 · '동작 줄이기': 고정 없이 'ABOUT / ME' → 프로필 → 01 · 02 · 03 순서로 쌓습니다.
  if (!isPinned) {
    return (
      <Box sx={{ mt: { xs: 10, md: 16 }, mb: { xs: 10, md: 14 } }}>
        <Box aria-hidden sx={{ fontSize: { xs: 'clamp(4rem, 22vw, 8rem)', md: 'clamp(6rem, 14vw, 12rem)' }, mb: { xs: -3, md: -5 } }}>
          <Box sx={ bigWordSx }>ABOUT</Box>
          <Box sx={{ textAlign: 'right' }}><Box sx={ bigWordSx }>ME</Box></Box>
        </Box>
        <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: { xs: 1.5, md: 2 }, maxWidth: 1080, mx: 'auto' }}>
          { profileCard }
          { nowCards }
        </Box>
      </Box>
    );
  }

  return (
    <Box
      ref={ sectionRef }
      sx={{
        position: 'relative',
        // 콘텐츠 폭 밖까지 화면 끝에서 끝으로 펼칩니다.
        width: '100vw',
        left: 'calc(50% - 50vw)',
        height: `calc(100vh * ${1 + PIN_RATIO})`,
        my: { md: 8 },
      }}
    >
      <Box sx={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}>
        {/* 1~2. 큰 'ABOUT ME' — 처음엔 한 줄, 스크롤하면 갈라집니다 (상자 뒤에서 흐리게 비침) */}
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.3em',
            fontSize: 'min(15vw, 30vh)',
          }}
        >
          <Box ref={ aboutRef } sx={{ ...bigWordSx, willChange: 'transform' }}>ABOUT</Box>
          <Box ref={ meRef } sx={{ ...bigWordSx, willChange: 'transform' }}>ME</Box>
        </Box>

        {/* 3~4. 가운데 프로필 + 바로 아래 01 · 02 · 03 */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            zIndex: 1,
            pt: 'calc(var(--nav-height) + 2vh)',
            pb: '4vh',
            px: { md: 5 },
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'clamp(12px, 2vh, 20px)',
          }}
        >
          <Box sx={{ width: '100%', maxWidth: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'clamp(12px, 2vh, 20px)' }}>
            { profileCard }
            { nowCards }
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default memo(HomeAboutMe);
