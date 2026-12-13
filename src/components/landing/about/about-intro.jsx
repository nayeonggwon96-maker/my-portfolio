import { useLayoutEffect, useRef } from 'react';
import { Box, Typography } from '@mui/material';
import { useMotionAllowed } from '../../../hooks/use-motion-allowed';
import { ABOUT_INTRO } from '../hero/profile-data';

/**
 * About 첫 장면 (참고: andlabdesign.com)
 * 어두운 화면에 키워드가 무작위로 하나씩 켜지는 격자 + 나의 스토리 · 철학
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
 * @param {{ story: string, philosophy: string, titleId: string }} props
 */
function KeywordGrid({ story, philosophy, titleId }) {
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
          { philosophy && <Box component="span" sx={{ display: 'block', mt: 1.5 }}>{ philosophy }</Box> }
        </Typography>
      </Box>
    </Box>
  );
}

/**
 * AboutIntro 컴포넌트
 * About 섹션의 시작 장면: 키워드 격자 → 나의 스토리 · 철학
 *
 * Props:
 * @param {string} story - 키워드 격자 아래에 나오는 나의 스토리 [Required]
 * @param {string} philosophy - 스토리 아래에 이어지는 나의 철학 [Optional]
 * @param {string} titleId - 섹션 제목(h2)의 id [Required]
 *
 * Example usage:
 * <AboutIntro story="..." philosophy="..." titleId="about-title" />
 */
function AboutIntro({ story, philosophy, titleId }) {
  return <KeywordGrid story={ story } philosophy={ philosophy } titleId={ titleId } />;
}

export default AboutIntro;
