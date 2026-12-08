import { Box, Skeleton, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import SectionHeader from '../../ui/section-header';
import ProjectThumbnail from '../../projects/project-thumbnail';
import { useProjects } from '../../../hooks/use-projects';
import { useHorizontalScroll } from '../../../hooks/use-horizontal-scroll';

/**
 * 카드 너비 — 모바일은 화면의 80%, PC 는 크게(화면의 46%) 보여주되
 * 고정된 화면(100vh) 안에 제목 · 진행 막대와 함께 들어가도록 높이 기준으로도 제한합니다. (썸네일 4:3)
 */
const CARD_WIDTH = { xs: '80vw', sm: '60vw', md: 'min(46vw, calc((100vh - 500px) * 4 / 3), 720px)' };

/** 숫자를 '01' 처럼 두 자리로 */
const pad = (number) => String(number).padStart(2, '0');

/**
 * WorkCard 컴포넌트
 * 가로 트랙에 놓이는 프로젝트 카드 한 장입니다. 누르면 상세 페이지로 이동합니다.
 *
 * Props:
 * @param {object} project - 프로젝트 데이터 [Required]
 * @param {number} index - 순서 (0부터) [Required]
 *
 * Example usage:
 * <WorkCard project={ project } index={ 0 } />
 */
function WorkCard({ project, index }) {
  return (
    <Box
      component={ RouterLink }
      to={ `/projects/${project.id}` }
      sx={{
        flex: '0 0 auto',
        width: CARD_WIDTH,
        scrollSnapAlign: 'start',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        color: 'var(--ink)',
        '&:hover': { color: 'var(--ink)', textDecoration: 'none' },
        '&:hover .work-image': { transform: 'scale(1.04)' },
        '&:hover .work-arrow': { color: 'var(--signal)', transform: 'rotate(45deg)' },
        '&:focus-visible': { outline: '2px solid var(--signal)', outlineOffset: 4 },
      }}
    >
      {/* 위: 순서 · 분류 · 기간 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 2, fontFamily: 'var(--font-mono)', fontSize: '0.72rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--graphite)' }}>
        <span>{ `(${pad(index + 1)})` }</span>
        <span>{ [project.category, project.period].filter(Boolean).join(' · ') }</span>
      </Box>

      <Box sx={{ overflow: 'hidden', borderRadius: '2px' }}>
        <Box className="work-image" sx={{ transition: 'transform 600ms cubic-bezier(0.22, 0.8, 0.24, 1)' }}>
          <ProjectThumbnail thumbnailUrl={ project.thumbnail_url } title={ project.title } width={ 900 } />
        </Box>
      </Box>

      {/* 아래: 제목 + 화살표 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
        <Typography
          component="h3"
          sx={{ m: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: { xs: '1.5rem', md: '2.2rem' }, lineHeight: 1.05, letterSpacing: '-0.03em' }}
        >
          { project.title }
        </Typography>
        <ArrowOutwardRoundedIcon className="work-arrow" sx={{ flexShrink: 0, fontSize: { xs: 24, md: 32 }, transition: 'transform 300ms ease, color 200ms ease' }} />
      </Box>
    </Box>
  );
}

/**
 * AllWorksCard 컴포넌트
 * 트랙 맨 끝에 놓이는 '전체 보기' 카드입니다.
 *
 * Props:
 * @param {number} total - 전체 프로젝트 수 [Required]
 *
 * Example usage:
 * <AllWorksCard total={ 5 } />
 */
function AllWorksCard({ total }) {
  return (
    <Box
      component={ RouterLink }
      to="/projects"
      sx={{
        flex: '0 0 auto',
        width: { xs: '60vw', md: 'clamp(240px, 20vw, 320px)' },
        alignSelf: 'stretch',
        scrollSnapAlign: 'start',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        p: 3,
        border: '1px solid var(--ink)',
        borderRadius: '2px',
        color: 'var(--ink)',
        transition: 'background-color 250ms ease, color 250ms ease',
        '&:hover': { bgcolor: 'var(--ink)', color: 'var(--paper)', textDecoration: 'none' },
        '&:hover .all-arrow': { transform: 'rotate(45deg)' },
      }}
    >
      <Box sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
        { `${pad(total)} projects` }
      </Box>
      <Box>
        <ArrowOutwardRoundedIcon className="all-arrow" sx={{ fontSize: 48, transition: 'transform 300ms ease' }} />
        <Typography sx={{ mt: 1, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: { xs: '1.6rem', md: '2rem' }, lineHeight: 1, letterSpacing: '-0.03em' }}>
          All works
        </Typography>
      </Box>
    </Box>
  );
}

/**
 * ScrollProgress 컴포넌트
 * 지금 몇 번째 카드를 보고 있는지(01 / 05)와 진행 막대를 표시합니다.
 *
 * Props:
 * @param {number} progress - 진행 비율 0~1 [Required]
 * @param {number} total - 전체 카드 수 [Required]
 *
 * Example usage:
 * <ScrollProgress progress={ 0.5 } total={ 5 } />
 */
function ScrollProgress({ progress, total }) {
  const current = Math.min(total, Math.floor(progress * total) + 1);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--graphite)' }}>
      <span aria-hidden>{ `${pad(current)} / ${pad(total)}` }</span>
      <Box sx={{ position: 'relative', flex: 1, height: 1, bgcolor: 'var(--line)' }}>
        <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'var(--ink)', transformOrigin: 'left', transform: `scaleX(${progress})` }} />
      </Box>
      <span aria-hidden>Scroll →</span>
    </Box>
  );
}

/**
 * SelectedWorks 컴포넌트
 * Home 의 (04) Selected works 섹션입니다.
 * - PC: 섹션이 화면에 고정된 채, 세로로 스크롤하는 만큼 카드 줄이 왼쪽으로 슬라이드됩니다.
 * - 모바일 · '동작 줄이기' 설정: 손가락으로 좌우로 넘기는 가로 스크롤입니다.
 *
 * Props: 없음
 *
 * Example usage:
 * <SelectedWorks />
 */
function SelectedWorks() {
  const { projects, isLoading } = useProjects();
  const { sectionRef, trackRef, isEnabled, progress, sectionHeight } = useHorizontalScroll([projects.length]);

  // 화면 양 끝까지 꽉 차게(full-bleed) 펼칩니다.
  // 부모 Stack 이 자식의 margin 을 0 으로 덮어쓰기 때문에 margin 대신 left 로 옮깁니다.
  const fullBleed = { width: '100vw', left: 'calc(50% - 50vw)' };

  return (
    <Box
      component="section"
      id="works"
      aria-labelledby="works-title"
      ref={ sectionRef }
      sx={{ ...fullBleed, position: 'relative', height: isEnabled && sectionHeight ? `${sectionHeight}px` : 'auto' }}
    >
      {/* 고정되는 화면: PC 에서는 sticky 로 화면에 붙어 있습니다 */}
      <Box
        sx={{
          position: isEnabled ? 'sticky' : 'static',
          top: 0,
          height: isEnabled ? '100vh' : 'auto',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: isEnabled ? 'flex-start' : 'center',
          gap: { xs: 3, md: 5 },
          // 상단 메뉴(약 64px) 아래로 56px 여백을 둡니다.
          pt: isEnabled ? 'calc(64px + 56px)' : 0,
          pb: isEnabled ? 4 : 0,
        }}
      >
        <Box sx={{ maxWidth: 'var(--content-max)', width: '100%', mx: 'auto', px: { xs: 2, sm: 3, md: 5 }, '& > div': { mb: 0 } }}>
          <SectionHeader index="04" label="Selected works" id="works-title" title="SELECTED WORKS" />
        </Box>

        {/* 카드 트랙: PC 에서는 translateX 로, 모바일에서는 네이티브 가로 스크롤로 움직입니다 */}
        <Box
          sx={{
            overflowX: isEnabled ? 'visible' : 'auto',
            scrollSnapType: isEnabled ? 'none' : 'x mandatory',
            scrollPaddingInline: { xs: 16, sm: 24 },
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          <Box
            component="ol"
            ref={ trackRef }
            sx={{
              m: 0,
              listStyle: 'none',
              display: 'flex',
              alignItems: 'flex-start',
              gap: { xs: 2, md: 4 },
              width: 'max-content',
              px: { xs: 2, sm: 3, md: 'max(40px, calc((100vw - var(--content-max)) / 2 + 40px))' },
              willChange: isEnabled ? 'transform' : 'auto',
              '& > li': { display: 'flex' },
            }}
          >
            { isLoading && [0, 1, 2].map((key) => (
              <li key={ key }><Skeleton variant="rectangular" sx={{ width: CARD_WIDTH, aspectRatio: '4 / 3' }} /></li>
            )) }
            { projects.map((project, index) => (
              <li key={ project.id }><WorkCard project={ project } index={ index } /></li>
            )) }
            { !isLoading && projects.length > 0 && (
              <li style={{ alignSelf: 'stretch' }}><AllWorksCard total={ projects.length } /></li>
            ) }
          </Box>
        </Box>

        { isEnabled && projects.length > 0 && (
          <Box sx={{ maxWidth: 'var(--content-max)', width: '100%', mx: 'auto', px: { md: 5 } }}>
            <ScrollProgress progress={ progress } total={ projects.length } />
          </Box>
        ) }
      </Box>
    </Box>
  );
}

export default SelectedWorks;
