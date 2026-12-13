import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useMotionAllowed } from '../../../hooks/use-motion-allowed';
import { ABOUT_INTRO } from '../hero/profile-data';

/**
 * About 첫 장면 3개 (참고: andlabdesign.com)
 * 1. KeywordGrid  — 어두운 화면에 키워드가 무작위로 하나씩 켜지는 격자 + 나의 스토리
 * 2. SplitStatement — 가운데 점선을 기준으로 문장이 양쪽으로 갈라져 나오는 장면 + 나의 철학
 * 3. StatRoller   — 도구 이름이 흐르는 띠 + 슬롯머신처럼 굴러가 맞춰지는 숫자
 */

/** 화면 너비 전체로 꽉 채우기 (Container 의 좌우 여백을 벗어남) */
const fullBleedSx = { position: 'relative', width: '100vw', left: 'calc(50% - 50vw)' };

const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.72rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

const clamp01 = (value) => Math.min(1, Math.max(0, value));

/**
 * 고정(sticky) 구간에서 얼마나 스크롤했는지 0~1 로 돌려줍니다.
 * @param {HTMLElement} section
 * @returns {number}
 */
function pinProgress(section) {
  const rect = section.getBoundingClientRect();
  return clamp01(-rect.top / Math.max(1, section.offsetHeight - window.innerHeight));
}

/**
 * 스크롤할 때마다(한 프레임에 한 번) onProgress(0~1) 를 부릅니다.
 * @param {import('react').RefObject<HTMLElement>} sectionRef
 * @param {(progress: number) => void} onProgress
 * @param {boolean} isEnabled
 */
function usePinProgress(sectionRef, onProgress, isEnabled) {
  const callbackRef = useRef(onProgress);
  useLayoutEffect(() => {
    callbackRef.current = onProgress;
  });

  useLayoutEffect(() => {
    if (!isEnabled) return undefined;
    let frameId = 0;
    const update = () => {
      frameId = 0;
      if (sectionRef.current) callbackRef.current(pinProgress(sectionRef.current));
    };
    const requestUpdate = () => { if (!frameId) frameId = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [sectionRef, isEnabled]);
}

/* ───────────── 1. 키워드 격자 ───────────── */

const KEYWORD_ROWS = ABOUT_INTRO.keywords;
const KEYWORD_COUNT = KEYWORD_ROWS.flat().length;
const HIGHLIGHT = new Set(ABOUT_INTRO.highlight);

/**
 * 키워드가 켜지는 순서 (매번 같은 '무작위' 순서가 되도록 고정된 씨앗값으로 섞어요)
 * KEYWORD_ORDER[n] = n 번째로 켜지는 키워드 (전체 목록에서의 위치)
 */
const KEYWORD_RANK = (() => {
  const order = Array.from({ length: KEYWORD_COUNT }, (_, index) => index);
  let seed = 7;
  for (let index = order.length - 1; index > 0; index -= 1) {
    seed = (seed * 9301 + 49297) % 233280;
    const swap = Math.floor((seed / 233280) * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  // rank[키워드 위치] = 몇 번째로 켜지는지
  const rank = [];
  order.forEach((wordIndex, turn) => { rank[wordIndex] = turn; });
  return rank;
})();

/** 줄마다 키워드의 전체 위치를 미리 붙여 둡니다 */
const KEYWORD_LINES = (() => {
  let position = 0;
  return KEYWORD_ROWS.map((row) => row.map((word) => {
    const item = { word, position, rank: KEYWORD_RANK[position], isHighlight: HIGHLIGHT.has(word) };
    position += 1;
    return item;
  }));
})();

/** 키워드가 모두 켜지는 시점 · 아래 문장이 나타나는 시점 (구간 진행률) */
const WORDS_END = 0.65;
const CAPTION_AT = 0.72;

/**
 * @param {{ story: string, titleId: string }} props
 */
function KeywordGrid({ story, titleId }) {
  const isAnimated = useMotionAllowed();
  const sectionRef = useRef(null);

  usePinProgress(sectionRef, (progress) => {
    const section = sectionRef.current;
    const litCount = Math.floor(clamp01(progress / WORDS_END) * KEYWORD_COUNT);
    section.querySelectorAll('[data-rank]').forEach((word) => {
      word.dataset.on = Number(word.dataset.rank) < litCount ? '1' : '0';
    });
    section.querySelector('[data-caption]').dataset.on = progress > CAPTION_AT ? '1' : '0';
  }, isAnimated);

  const initial = isAnimated ? '0' : '1';

  return (
    <Box
      ref={ sectionRef }
      sx={{ ...fullBleedSx, height: isAnimated ? '260vh' : 'auto', bgcolor: 'var(--ink)', color: 'var(--paper)' }}
    >
      <Box
        sx={{
          position: isAnimated ? 'sticky' : 'relative',
          top: 0,
          height: isAnimated ? '100vh' : 'auto',
          py: isAnimated ? 0 : { xs: 12, md: 16 },
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography sx={{ ...monoSx, position: 'absolute', top: { xs: 24, md: 40 }, left: { xs: 16, sm: 24, md: 40 }, color: 'rgba(244,242,238,0.5)' }}>
          (02) — About
        </Typography>

        <Typography
          id={ titleId }
          component="h2"
          sx={{
            width: { xs: '92vw', sm: 'min(820px, 88vw)' },
            m: 0,
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: { xs: 'clamp(0.62rem, 3.05vw, 1rem)', sm: 'clamp(0.95rem, 1.9vw, 1.9rem)' },
            lineHeight: 1.32,
            letterSpacing: '-0.01em',
            textTransform: 'uppercase',
          }}
        >
          { KEYWORD_LINES.map((line) => (
            <Box key={ line[0].position } component="span" sx={{ display: 'flex', justifyContent: 'space-between', gap: '1em' }}>
              { line.map((item) => (
                <Box
                  key={ item.position }
                  component="span"
                  data-rank={ item.rank }
                  data-on={ initial }
                  sx={{
                    whiteSpace: 'nowrap',
                    opacity: 0,
                    transition: 'opacity 350ms ease',
                    color: item.isHighlight ? 'var(--signal)' : 'var(--paper)',
                    '&[data-on="1"]': { opacity: 1 },
                  }}
                >
                  { item.word }
                </Box>
              )) }
            </Box>
          )) }
        </Typography>

        <Typography
          data-caption
          data-on={ initial }
          sx={{
            width: { xs: '92vw', sm: 'min(820px, 88vw)' },
            mt: { xs: 3, md: 4 },
            fontSize: { xs: '0.9rem', md: '1rem' },
            lineHeight: 1.75,
            color: 'rgba(244,242,238,0.85)',
            opacity: 0,
            transform: 'translateY(10px)',
            transition: 'opacity 600ms ease, transform 600ms ease',
            '&[data-on="1"]': { opacity: 1, transform: 'none' },
          }}
        >
          { story }
        </Typography>
      </Box>
    </Box>
  );
}

/* ───────────── 2. 갈라지는 문장 ───────────── */

const { left: SPLIT_LEFT, right: SPLIT_RIGHT } = ABOUT_INTRO.split;

const splitTextSx = {
  fontFamily: 'var(--font-display)',
  fontWeight: 800,
  fontSize: { xs: 'clamp(1rem, 4.6vw, 1.6rem)', md: 'clamp(1.6rem, 3.6vw, 4.6rem)' },
  lineHeight: 1,
  letterSpacing: '-0.03em',
  textTransform: 'uppercase',
  '& em': { fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400, textTransform: 'none', letterSpacing: 0 },
};

/**
 * @param {{ lines: string[], em: string }} props
 */
function SplitLines({ lines, em }) {
  return (
    <>
      { lines.map((line, index) => (
        <Box key={ line } component="span" sx={{ display: 'block' }}>
          { line }
          { index === lines.length - 1 && <>{ ' ' }<em>{ em }</em></> }
        </Box>
      )) }
    </>
  );
}

/**
 * @param {{ philosophy: string }} props
 */
function SplitStatement({ philosophy }) {
  const isAnimated = useMotionAllowed();
  const sectionRef = useRef(null);
  const lineRef = useRef(null);
  const leftRef = useRef(null);
  const rightRef = useRef(null);
  const bodyRef = useRef(null);

  usePinProgress(sectionRef, (progress) => {
    lineRef.current.style.transform = `scaleY(${clamp01(progress / 0.25)})`;
    const open = clamp01((progress - 0.2) / 0.45);
    const eased = 1 - (1 - open) ** 3;
    const hidden = (1 - eased) * 100;
    leftRef.current.style.clipPath = `inset(0 0 0 ${hidden}%)`;
    leftRef.current.style.transform = `translateX(${(1 - eased) * 60}px)`;
    rightRef.current.style.clipPath = `inset(0 ${hidden}% 0 0)`;
    rightRef.current.style.transform = `translateX(${-(1 - eased) * 60}px)`;
    bodyRef.current.style.opacity = String(clamp01((progress - 0.65) / 0.15));
  }, isAnimated);

  const sentence = `${SPLIT_LEFT.lines.join(' ')} ${SPLIT_LEFT.em} ${SPLIT_RIGHT.lines.join(' ')} ${SPLIT_RIGHT.em}`;

  return (
    <Box ref={ sectionRef } sx={{ ...fullBleedSx, height: isAnimated ? '240vh' : 'auto', bgcolor: 'var(--paper-deep)' }}>
      <Box
        sx={{
          position: isAnimated ? 'sticky' : 'relative',
          top: 0,
          height: isAnimated ? '100vh' : { xs: '70vh', md: '80vh' },
          overflow: 'hidden',
        }}
      >
        {/* 종이를 접었다 편 듯한 가로 주름 */}
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '50%',
            height: '2px',
            background: 'linear-gradient(to bottom, rgba(17,17,17,0.12), rgba(255,255,255,0.85))',
            boxShadow: '0 6px 14px rgba(17,17,17,0.06)',
          }}
        />
        {/* 위에서 아래로 그어지는 가운데 점선 */}
        <Box
          ref={ lineRef }
          aria-hidden
          sx={{
            position: 'absolute',
            top: '18%',
            bottom: '18%',
            left: '50%',
            borderLeft: '1px dashed rgba(17,17,17,0.45)',
            transformOrigin: 'top',
          }}
        />

        <Typography component="p" aria-label={ sentence } sx={{ m: 0 }}>
          <Box
            component="span"
            aria-hidden
            sx={{ position: 'absolute', top: '50%', left: 0, width: '50%', transform: 'translateY(-50%)', display: 'flex', justifyContent: 'flex-end', pr: '4vw' }}
          >
            <Box ref={ leftRef } component="span" sx={{ ...splitTextSx, textAlign: 'right' }}>
              <SplitLines { ...SPLIT_LEFT } />
            </Box>
          </Box>
          <Box
            component="span"
            aria-hidden
            sx={{ position: 'absolute', top: '50%', right: 0, width: '50%', transform: 'translateY(-50%)', display: 'flex', justifyContent: 'flex-start', pl: '4vw' }}
          >
            <Box ref={ rightRef } component="span" sx={ splitTextSx }>
              <SplitLines { ...SPLIT_RIGHT } />
            </Box>
          </Box>
        </Typography>

        <Typography
          ref={ bodyRef }
          sx={{
            position: 'absolute',
            bottom: '11%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'min(560px, 86vw)',
            textAlign: 'center',
            fontSize: { xs: '0.9rem', md: '1rem' },
            lineHeight: 1.75,
            color: '#444',
            opacity: isAnimated ? 0 : 1,
          }}
        >
          { philosophy }
        </Typography>
      </Box>
    </Box>
  );
}

/* ───────────── 3. 굴러가는 숫자 ───────────── */

const DIGITS = '0123456789'.split('');
const DASHED = '1px dashed rgba(244,242,238,0.3)';

/**
 * 자릿수 하나: 0~9 가 세로로 쌓인 띠를 올려서 맞는 숫자에 멈춥니다.
 * @param {{ digit: string, isShown: boolean, delay: number, isAnimated: boolean }} props
 */
function RollingDigit({ digit, isShown, delay, isAnimated }) {
  const target = DIGITS.includes(digit) ? Number(digit) : 0;
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        flexDirection: 'column',
        transform: `translateY(-${isShown ? target : 0}em)`,
        transition: isAnimated ? `transform 1600ms cubic-bezier(0.2, 0.8, 0.2, 1) ${delay}ms` : 'none',
      }}
    >
      { DIGITS.map((value) => (
        <Box key={ value } component="span" sx={{ height: '1em', lineHeight: 1 }}>{ value }</Box>
      )) }
    </Box>
  );
}

/**
 * @param {{ stats: Array<{ id: string, label: string, value: string, text: string }>, tools: string[] }} props
 */
function StatRoller({ stats, tools }) {
  const isAnimated = useMotionAllowed();
  const sectionRef = useRef(null);
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setIsShown(true);
      observer.disconnect();
    }, { threshold: 0.35 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const showDigits = isShown || !isAnimated;

  return (
    <Box
      ref={ sectionRef }
      sx={{ ...fullBleedSx, bgcolor: 'var(--ink)', color: 'var(--paper)', pt: { xs: 8, md: 12 }, pb: { xs: 10, md: 14 }, mb: { xs: 8, md: 12 } }}
    >
      {/* 도구 이름이 흐르는 띠 */}
      <Box sx={{ overflow: 'hidden', whiteSpace: 'nowrap', borderBottom: '1px dashed rgba(244,242,238,0.3)', pb: { xs: 2.5, md: 3.5 } }}>
        <Box
          aria-label={ `사용하는 도구: ${tools.join(', ')}` }
          sx={{
            display: 'inline-flex',
            gap: { xs: 5, md: 11 },
            pl: { xs: 5, md: 11 },
            fontSize: { xs: '1rem', md: 'clamp(1.1rem, 1.8vw, 1.6rem)' },
            fontWeight: 700,
            animation: isAnimated ? 'about-tools 28s linear infinite' : 'none',
            '@keyframes about-tools': { to: { transform: 'translateX(-50%)' } },
          }}
        >
          { [...tools, ...tools].map((tool, index) => (
            <Box key={ `${tool}-${index}` } component="span" aria-hidden>{ tool }</Box>
          )) }
        </Box>
      </Box>

      <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' } }}>
        { stats.map((stat, statIndex) => (
          <Box
            key={ stat.id }
            sx={{
              px: { xs: 2, sm: 3, md: 5 },
              pt: { xs: 2.5, md: 3.5 },
              pb: 1,
              // 모바일은 2칸 × 2줄, PC 는 4칸 한 줄 — 칸 사이에만 점선
              borderLeft: { xs: statIndex % 2 ? DASHED : 0, md: statIndex ? DASHED : 0 },
              borderTop: { xs: statIndex > 1 ? DASHED : 0, md: 0 },
            }}
          >
            <Box component="dt" sx={{ ...monoSx, color: 'rgba(244,242,238,0.6)' }}>{ stat.label }</Box>
            <Box component="dd" sx={{ m: 0 }}>
              <Box
                component="span"
                aria-label={ stat.value }
                sx={{
                  display: 'flex',
                  mt: { xs: 1.5, md: 2 },
                  height: '1em',
                  overflow: 'hidden',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  // 가장 넓은 '2026'(약 4.5글자 폭)이 한 칸에 들어가는 크기
                  fontSize: { xs: 'clamp(1.8rem, 8.4vw, 4rem)', md: 'clamp(2.4rem, 4.2vw, 7rem)' },
                  lineHeight: 1,
                  letterSpacing: '-0.03em',
                }}
              >
                { stat.value.split('').map((digit, digitIndex) => (
                  <Box key={ digitIndex } component="span" aria-hidden sx={{ display: 'inline-flex' }}>
                    <RollingDigit digit={ digit } isShown={ showDigits } delay={ statIndex * 120 + digitIndex * 90 } isAnimated={ isAnimated } />
                  </Box>
                )) }
              </Box>
              <Box component="span" sx={{ display: 'block', mt: 2, fontSize: '0.88rem', lineHeight: 1.6, color: 'rgba(244,242,238,0.6)' }}>
                { stat.text }
              </Box>
            </Box>
          </Box>
        )) }
      </Box>

      <Typography sx={{ px: { xs: 2, sm: 3, md: 5 }, pt: { xs: 4, md: 5 }, maxWidth: 680, lineHeight: 1.75, color: 'rgba(244,242,238,0.75)' }}>
        { ABOUT_INTRO.statsNote }
      </Typography>
    </Box>
  );
}

/**
 * AboutIntro 컴포넌트
 * About 섹션의 시작 부분: 키워드 격자 → 갈라지는 문장 → 굴러가는 숫자
 *
 * Props:
 * @param {string} story - 키워드 격자 아래에 나오는 나의 스토리 [Required]
 * @param {string} philosophy - 갈라지는 문장 아래에 나오는 나의 철학 [Required]
 * @param {Array<object>} stats - 숫자 4개 { id, label, value, text } [Required]
 * @param {string[]} tools - 흐르는 띠의 도구 이름 [Required]
 * @param {string} titleId - 섹션 제목(h2)의 id [Required]
 *
 * Example usage:
 * <AboutIntro story="..." philosophy="..." stats={ stats } tools={ tools } titleId="about-title" />
 */
function AboutIntro({ story, philosophy, stats, tools, titleId }) {
  return (
    <>
      <KeywordGrid story={ story } titleId={ titleId } />
      <SplitStatement philosophy={ philosophy } />
      <StatRoller stats={ stats } tools={ tools } />
    </>
  );
}

export default AboutIntro;
