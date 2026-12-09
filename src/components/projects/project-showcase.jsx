import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { keyframes } from '@emotion/react';
import { Link as RouterLink } from 'react-router-dom';
import { getThumbnailSrc } from '../../utils/thumbnail';
import { stretchUpSx } from '../../utils/stretch-text';

/** 상단 네비게이션 바 높이(px, 태블릿 이상). 무대가 이 아래에 고정됩니다. */
const NAV_HEIGHT = 64;
/** 무대(한 화면) 높이: 화면 높이 - 네비게이션 바 */
const STAGE_HEIGHT = `calc(100vh - ${NAV_HEIGHT}px)`;

/** 프로젝트가 바뀔 때 글자가 아래에서 살짝 올라오는 효과 */
const riseIn = keyframes`
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
`;

/** 바뀌는 글자에 공통으로 적용하는 애니메이션 스타일 */
const riseInSx = {
  animation: `${riseIn} 600ms cubic-bezier(0.22, 0.8, 0.24, 1) both`,
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
};

/** 왼쪽 정보(분야 · 기간 · 기술 스택) 글자 스타일 */
const metaTextSx = {
  m: 0,
  fontSize: '0.8rem',
  fontWeight: 700,
  lineHeight: 1.6,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: 'var(--ink)',
};

/**
 * '01' 처럼 두 자리 숫자로 바꿉니다.
 * @param {number} value
 * @returns {string}
 */
function pad2(value) {
  return String(value).padStart(2, '0');
}

/**
 * ProjectShowcase 컴포넌트 (태블릿·데스크톱용)
 * 화면에 고정된 무대 위에서 스크롤할 때마다 프로젝트가 한 장씩 넘어가는 쇼케이스입니다.
 * - 가운데: 세로형 커버 이미지 + 큰 제목 (누르면 상세 페이지로 이동)
 * - 왼쪽: 분야 · 기간 · 기술 스택 / 오른쪽: (현재/전체) 번호
 * - 아래: 썸네일 띠 (누르면 해당 프로젝트로 스크롤)
 *
 * Props:
 * @param {Array<object>} projects - 프로젝트 목록 (1개 이상) [Required]
 * @param {React.ReactNode} headerExtra - 섹션 제목 옆에 붙일 요소 (예: 기술 필터 표시) [Optional]
 *
 * Example usage:
 * <ProjectShowcase projects={ projects } />
 */
function ProjectShowcase({ projects, headerExtra = null }) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const lastIndex = projects.length - 1;
  const activeProject = projects[activeIndex];

  // 스크롤 위치로 지금 보여줄 프로젝트를 계산합니다. (한 프레임에 한 번만 계산)
  useEffect(() => {
    let frameId = 0;

    const updateActiveIndex = () => {
      frameId = 0;
      const track = trackRef.current;
      if (!track) return;
      const stageHeight = window.innerHeight - NAV_HEIGHT;
      const scrolled = NAV_HEIGHT - track.getBoundingClientRect().top;
      const nextIndex = Math.floor((scrolled + stageHeight / 2) / stageHeight);
      setActiveIndex(Math.max(0, Math.min(lastIndex, nextIndex)));
    };

    const handleScroll = () => {
      if (!frameId) frameId = window.requestAnimationFrame(updateActiveIndex);
    };

    updateActiveIndex();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [lastIndex]);

  // 썸네일 띠를 누르면 해당 프로젝트가 보이는 위치까지 스크롤합니다.
  const scrollToProject = useCallback((index) => {
    const track = trackRef.current;
    if (!track) return;
    const stageHeight = window.innerHeight - NAV_HEIGHT;
    const trackTop = track.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: trackTop + index * stageHeight + 1, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, []);

  return (
    // 프로젝트 수만큼 화면 높이를 확보해서, 그 길이만큼 스크롤하는 동안 무대가 고정됩니다.
    <Box ref={ trackRef } sx={{ position: 'relative', height: `calc(${projects.length} * (${STAGE_HEIGHT}))` }}>
      <Box
        component="section"
        aria-label="프로젝트 쇼케이스"
        sx={{
          position: 'sticky',
          top: NAV_HEIGHT,
          height: STAGE_HEIGHT,
          minHeight: 560,
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          gridTemplateRows: 'auto 1fr auto',
          columnGap: 4,
          py: 3,
        }}
      >
        {/* 윗줄: 섹션 제목 */}
        <Box sx={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <Typography component="span" sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--graphite)' }}>
            (Selected Works)
          </Typography>
          <Typography
            component="h1"
            sx={{ m: 0, fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--ink)', ...stretchUpSx({ lineHeight: 1.2 }) }}
          >
            Projects
          </Typography>
          { headerExtra }
        </Box>

        {/* 왼쪽: 분야 · 기간 · 기술 스택 */}
        <Box key={ `meta-${activeProject.id}` } sx={{ alignSelf: 'center', ...riseInSx }}>
          { activeProject.category && <Typography sx={ metaTextSx }>{ activeProject.category }</Typography> }
          { activeProject.period && <Typography sx={ metaTextSx }>{ activeProject.period }</Typography> }
          { activeProject.tech_stack?.length > 0 && (
            <Typography sx={{ ...metaTextSx, color: 'var(--graphite)' }}>
              { activeProject.tech_stack.join(', ') }
            </Typography>
          ) }
        </Box>

        {/* 가운데: 커버 카드 */}
        <Box
          component={ RouterLink }
          to={ `/projects/${activeProject.id}` }
          aria-label={ `${activeProject.title} 자세히 보기` }
          sx={{
            alignSelf: 'center',
            position: 'relative',
            display: 'block',
            height: `min(calc(${STAGE_HEIGHT} - 230px), 620px)`,
            minHeight: 320,
            aspectRatio: '2 / 3',
            overflow: 'hidden',
            borderRadius: '4px',
            border: '1px solid var(--line)',
            bgcolor: 'var(--paper-deep)',
            boxShadow: '0 30px 60px rgba(17, 17, 17, 0.18)',
            color: '#FFFFFF',
            '&:hover': { color: '#FFFFFF', textDecoration: 'none' },
            '&:focus-visible': { outline: '2px solid var(--signal)', outlineOffset: 4 },
            // 평소엔 이미지를 살짝 흐리고 어둡게 해서 제목을 강조하고, 마우스를 올리면 또렷하게 보여줍니다.
            '&:hover .showcase-cover, &:focus-visible .showcase-cover': { filter: 'none', transform: 'scale(1.04)' },
            '&:hover .showcase-dim, &:focus-visible .showcase-dim': { opacity: 0.45 },
            '&:hover .showcase-hint, &:focus-visible .showcase-hint': { opacity: 1, transform: 'translateY(0)' },
          }}
        >
          {/* 모든 커버를 겹쳐 두고 현재 프로젝트만 보이게 해서 부드럽게 바뀝니다. */}
          { projects.map((project, index) => {
            const src = getThumbnailSrc(project.cover_url, 900);
            if (!src) return null;
            return (
              <Box
                key={ project.id }
                component="img"
                className="showcase-cover"
                src={ src }
                alt=""
                decoding="async"
                draggable={ false }
                sx={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'top center',
                  opacity: index === activeIndex ? 1 : 0,
                  filter: 'blur(2px)',
                  transform: 'scale(1.02)',
                  transition: 'opacity 600ms ease, filter 400ms ease, transform 700ms cubic-bezier(0.22, 0.8, 0.24, 1)',
                  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                }}
              />
            );
          }) }

          {/* 글자가 잘 보이도록 이미지 위를 어둡게 덮는 막 */}
          <Box
            aria-hidden
            className="showcase-dim"
            sx={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(ellipse at center, rgba(17, 17, 17, 0.78) 0%, rgba(17, 17, 17, 0.5) 75%)',
              transition: 'opacity 400ms ease',
            }}
          />

          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1.5,
              px: 3,
              textAlign: 'center',
            }}
          >
            <Typography
              component="span"
              className="showcase-hint"
              sx={{
                fontSize: '0.85rem',
                fontWeight: 600,
                opacity: 0.75,
                transform: 'translateY(4px)',
                transition: 'opacity 300ms ease, transform 300ms ease',
              }}
            >
              자세히 보기 →
            </Typography>
            <Typography
              key={ `title-${activeProject.id}` }
              component="h2"
              sx={{
                m: 0,
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: 'clamp(2rem, 4vw, 3.2rem)',
                lineHeight: 1.05,
                letterSpacing: '-0.03em',
                wordBreak: 'keep-all',
                textShadow: '0 2px 16px rgba(0, 0, 0, 0.35)',
                ...riseInSx,
              }}
            >
              { activeProject.title }
            </Typography>
          </Box>
        </Box>

        {/* 오른쪽: (현재/전체) 번호 */}
        <Typography
          aria-live="polite"
          sx={{
            alignSelf: 'center',
            justifySelf: 'end',
            fontSize: '0.95rem',
            fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
            color: 'var(--ink)',
          }}
        >
          <Box component="span" sx={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
            { `${projects.length}개 중 ${activeIndex + 1}번째 프로젝트: ${activeProject.title}` }
          </Box>
          <span aria-hidden>{ `(${pad2(activeIndex + 1)}/${pad2(projects.length)})` }</span>
        </Typography>

        {/* 아랫줄: 썸네일 띠 + 스크롤 안내 */}
        <Box sx={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center' }}>
          <span />
          <Box component="ul" aria-label="프로젝트 바로가기" sx={{ display: 'flex', gap: 0.75, m: 0, p: 0, listStyle: 'none' }}>
            { projects.map((project, index) => {
              const isActive = index === activeIndex;
              return (
                <li key={ project.id }>
                  <Box
                    component="button"
                    type="button"
                    onClick={ () => scrollToProject(index) }
                    aria-label={ `${index + 1}번째 프로젝트 보기: ${project.title}` }
                    aria-current={ isActive ? 'true' : undefined }
                    sx={{
                      display: 'block',
                      width: 40,
                      height: 52,
                      p: 0,
                      overflow: 'hidden',
                      cursor: 'pointer',
                      borderRadius: '2px',
                      border: '2px solid',
                      borderColor: isActive ? 'var(--signal)' : 'transparent',
                      bgcolor: 'var(--paper-deep)',
                      opacity: isActive ? 1 : 0.55,
                      transform: isActive ? 'translateY(-4px)' : 'none',
                      transition: 'opacity 300ms ease, transform 300ms ease, border-color 300ms ease',
                      '&:hover': { opacity: 1 },
                      '&:focus-visible': { outline: '2px solid var(--signal)', outlineOffset: 2 },
                    }}
                  >
                    <Box
                      component="img"
                      src={ getThumbnailSrc(project.cover_url, 200) }
                      alt=""
                      loading="lazy"
                      sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
                    />
                  </Box>
                </li>
              );
            }) }
          </Box>
          <Typography
            aria-hidden
            sx={{
              justifySelf: 'end',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'var(--graphite)',
              opacity: activeIndex < lastIndex ? 1 : 0,
              transition: 'opacity 300ms ease',
            }}
          >
            (Keep scrolling ↓)
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

export default ProjectShowcase;
