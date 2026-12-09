import { useEffect, useRef, useState } from 'react';
import { Box, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import SectionHeader from '../../ui/section-header';
import { secondaryButtonSx } from '../../projects/project-button-styles';

/** 화면 고정 + 글자 가르기를 켤 조건 (좁은 화면 · '동작 줄이기'에서는 정적인 화면) */
const PINNED_QUERY = '(min-width: 900px) and (prefers-reduced-motion: no-preference)';

/** 고정된 채로 스크롤하는 길이 = 화면 높이 × 이 값 (참고: 2600px ≈ 900px 화면의 2.9배) */
const PIN_LENGTH_RATIO = 2.6;
/** 글자가 갈라지는 구간 = 스크롤 시작부터 화면 높이 1배만큼 */
const SPLIT_LENGTH_RATIO = 1;
/** 글자가 자기 높이의 몇 % 만큼 위 · 아래로 이동하는지 */
const SPLIT_PERCENT = 97;
/** 버튼이 아래로 내려가는 거리(px) */
const BUTTON_DROP = 150;
/** 카드가 펼쳐지기 시작하는 시점 (글자 가르기 구간의 이 비율을 지나면) */
const CARDS_AT = 0.55;
/** 카드 한 장이 펼쳐지는 시간 · 카드 사이 간격(ms) */
const CARD_DURATION = 350;

/** 작은 모노 글자 */
const monoSx = {
  fontFamily: 'var(--font-mono)',
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
};

/**
 * StatCard 컴포넌트
 * 반투명 유리 카드 — 맨 위 제목(양 끝 점 + 밑줄) · 큰 숫자 · 단위 · 설명(윗줄)
 * 뒤의 큰 글자가 흐리게 비쳐 보이도록 backdrop-filter 를 씁니다.
 *
 * Props:
 * @param {object} card - { id, title, value, unit, text } [Required]
 * @param {boolean} isOpen - 펼쳐진 상태 [Required]
 * @param {number} order - 몇 번째 카드인지 (펼쳐지는 순서) [Required]
 * @param {boolean} isStatic - 애니메이션 없이 처음부터 펼쳐 둘지 [Optional, 기본값: false]
 *
 * Example usage:
 * <StatCard card={ card } isOpen order={ 0 } />
 */
function StatCard({ card, isOpen, order, isStatic = false }) {
  const isLongValue = String(card.value).length > 3;

  return (
    <Box
      component="li"
      sx={{
        position: 'relative',
        listStyle: 'none',
        p: { xs: '16px 14px', md: '20px 24px' },
        border: '1px solid var(--ink)',
        textAlign: 'center',
        color: 'var(--ink)',
        bgcolor: 'color-mix(in srgb, var(--paper) 50%, transparent)',
        WebkitBackdropFilter: 'blur(20px)',
        backdropFilter: 'blur(20px)',
        transformOrigin: 'center',
        transform: isStatic || isOpen ? 'scaleY(1)' : 'scaleY(0)',
        // 펼칠 때만 순서대로 늦추고, 접을 때는 한꺼번에 바로 접습니다.
        transition: isStatic ? 'none' : `transform ${CARD_DURATION}ms cubic-bezier(0.22, 0.8, 0.24, 1) ${isOpen ? order * CARD_DURATION : 0}ms`,
      }}
    >
      {/* 제목: 양 끝에 점, 아래에 줄 */}
      <Box
        sx={{
          ...monoSx,
          position: 'relative',
          fontSize: { xs: 11, md: 13 },
          fontWeight: 700,
          pb: 2,
          mb: { xs: 3, md: 'clamp(24px, 6vh, 72px)' },
          borderBottom: '1px solid var(--ink)',
          '&::before, &::after': { content: '""', position: 'absolute', top: 3, width: 8, height: 8, borderRadius: '50%', bgcolor: 'var(--ink)' },
          '&::before': { left: 0 },
          '&::after': { right: 0 },
        }}
      >
        { card.title }
      </Box>
      <Box
        sx={{
          fontFamily: 'var(--font-serif)',
          // '2026.11' 처럼 긴 값은 카드 밖으로 넘치지 않게 작게 씁니다.
          fontSize: isLongValue
            ? { xs: '2.2rem', md: 'clamp(40px, min(4.4vw, 9vh), 96px)' }
            : { xs: '3.2rem', md: 'clamp(56px, min(7.5vw, 15vh), 160px)' },
          lineHeight: 1.05,
          whiteSpace: 'nowrap',
          // 큰 값과 작은 값의 높이를 맞춰 카드 높이가 같게
          minHeight: { md: 'clamp(59px, min(7.9vw, 15.75vh), 168px)' },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        { card.value }
      </Box>
      <Box sx={{ ...monoSx, mt: 0.5, fontSize: { xs: 13, md: 18 }, fontWeight: 700 }}>{ card.unit }</Box>
      <Box sx={{ mt: { xs: 2, md: 'clamp(16px, 3vh, 40px)' }, pt: 1.25, borderTop: '1px solid var(--ink)', fontSize: { xs: 12, md: 14 }, lineHeight: 1.5, color: 'var(--graphite)', wordBreak: 'keep-all', display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 4, overflow: 'hidden' }} title={ card.text }>
        { card.text }
      </Box>
    </Box>
  );
}

/**
 * AboutSplitIntro 컴포넌트
 * Home About 섹션의 시작 화면입니다. (참고: adcapsule.kr 의 ABOUT US)
 * PC: 섹션이 화면에 고정된 채로 스크롤하면 가운데의 큰 'ABOUT' 은 위로, 'ME' 는 아래로 갈라지고,
 *     그 틈에서 반투명 유리 카드 4장이 하나씩 위아래로 펼쳐집니다. 버튼도 함께 아래로 내려갑니다.
 * 모바일 · '동작 줄이기': 고정 없이 글자와 카드를 바로 보여줍니다.
 *
 * Props:
 * @param {Array<object>} cards - 카드 4장 { id, title, value, unit, text } (text 는 4줄까지 보이고 나머지는 '…') [Required]
 * @param {string} titleId - 큰 글자(h2)의 id (섹션 aria-labelledby 연결용) [Required]
 *
 * Example usage:
 * <AboutSplitIntro cards={ cards } titleId="about-title" />
 */
function AboutSplitIntro({ cards, titleId }) {
  const sectionRef = useRef(null);
  const aboutRef = useRef(null);
  const meRef = useRef(null);
  const buttonRef = useRef(null);
  const [isPinned, setIsPinned] = useState(() => window.matchMedia(PINNED_QUERY).matches);
  const [areCardsOpen, setAreCardsOpen] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(PINNED_QUERY);
    const handleChange = () => setIsPinned(media.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!isPinned || !section) return undefined;

    let frameId = 0;
    const update = () => {
      frameId = 0;
      const scrolled = -section.getBoundingClientRect().top;
      const split = Math.min(1, Math.max(0, scrolled / (window.innerHeight * SPLIT_LENGTH_RATIO)));
      if (aboutRef.current) aboutRef.current.style.transform = `translateY(${-split * SPLIT_PERCENT}%)`;
      if (meRef.current) meRef.current.style.transform = `translateY(${split * SPLIT_PERCENT}%)`;
      if (buttonRef.current) buttonRef.current.style.transform = `translate(-50%, ${split * BUTTON_DROP}px)`;
      // 지나가면 펼치고, 다시 올라가면 접습니다. (참고 사이트의 play / reset 동작)
      setAreCardsOpen(split >= CARDS_AT);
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
  }, [isPinned]);

  /** 큰 글자 한 덩어리 (ABOUT / ME) */
  const bigWordSx = {
    display: 'inline-block',
    fontFamily: 'var(--font-serif)',
    fontWeight: 400,
    fontSize: { xs: 'clamp(4.5rem, 22vw, 8rem)', md: 'clamp(140px, 19vw, 300px)' },
    lineHeight: 1,
    letterSpacing: '-0.01em',
    willChange: isPinned ? 'transform' : 'auto',
  };

  const title = (
    <Box
      component="h2"
      id={ titleId }
      aria-label="About me"
      sx={{
        m: 0,
        display: 'flex',
        justifyContent: 'center',
        gap: { xs: '0.25em', md: 'clamp(40px, 6vw, 115px)' },
        color: 'var(--ink)',
        ...(isPinned && { position: 'absolute', top: '50%', left: 0, right: 0, transform: 'translateY(-50%)', zIndex: 0 }),
      }}
    >
      <Box component="span" ref={ aboutRef } aria-hidden sx={ bigWordSx }>ABOUT</Box>
      <Box component="span" ref={ meRef } aria-hidden sx={{ ...bigWordSx, fontStyle: 'italic' }}>
        ME
        <Box component="span" sx={{ color: 'var(--signal)', fontStyle: 'normal' }}>.</Box>
      </Box>
    </Box>
  );

  const cardList = (
    <Box
      component="ul"
      aria-label="About 요약"
      sx={{
        m: 0,
        p: 0,
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
        gap: { xs: 1.5, md: 2.5 },
        width: '100%',
        ...(isPinned && { position: 'absolute', top: '50%', left: 0, right: 0, transform: 'translateY(-50%)', zIndex: 1 }),
      }}
    >
      { cards.map((card, order) => (
        <StatCard key={ card.id } card={ card } order={ order } isOpen={ areCardsOpen } isStatic={ !isPinned } />
      )) }
    </Box>
  );

  const moreButton = (
    <Button component={ RouterLink } to="/about" endIcon={ <ArrowOutwardRoundedIcon /> } sx={ secondaryButtonSx }>
      More about me
    </Button>
  );

  // 모바일 · '동작 줄이기': 위에서 아래로 차례대로
  if (!isPinned) {
    return (
      <Box sx={{ mb: { xs: 8, md: 12 } }}>
        <SectionHeader index="02" label="About" />
        { title }
        <Box sx={{ mt: 4 }}>{ cardList }</Box>
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>{ moreButton }</Box>
      </Box>
    );
  }

  return (
    <Box ref={ sectionRef } sx={{ position: 'relative', height: `calc(100vh * ${1 + PIN_LENGTH_RATIO})`, mb: { md: 12 } }}>
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          // 상단 메뉴 아래로 여백을 두고 시작합니다.
          pt: 'calc(var(--nav-height) + 32px)',
          overflow: 'hidden',
        }}
      >
        <Box sx={{ '& > div': { mb: 0 } }}>
          <SectionHeader index="02" label="About" />
        </Box>
        <Box sx={{ position: 'relative', flex: 1 }}>
          { title }
          { cardList }
          <Box ref={ buttonRef } sx={{ position: 'absolute', left: '50%', bottom: '8%', transform: 'translateX(-50%)', zIndex: 2 }}>
            { moreButton }
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default AboutSplitIntro;
