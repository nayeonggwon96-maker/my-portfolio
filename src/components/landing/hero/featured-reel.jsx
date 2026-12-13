import { Box } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import { getThumbnailSrc } from '../../../utils/thumbnail';
import { stretchUpSx } from '../../../utils/stretch-text';

/** 작은 모노 레이블 */
const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.7rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

/** 두 자리 번호 (1 → '01') */
const pad = (number) => String(number).padStart(2, '0');

/**
 * FeaturedReel 컴포넌트
 * Hero 왼쪽 아래의 작은 'Featured work' 카드입니다. 프로젝트 화면이 몇 초마다 천천히 바뀌며(쇼릴),
 * 스크롤하면 Hero 가 이 카드를 화면 전체 크기로 키웁니다. (참고: 301lab.com 인트로의 Featured work)
 * - 작을 때: 왼쪽 위 'Featured work' · 아래 프로젝트 이름 (smallInfoRef)
 * - 화면 가득일 때: 큰 프로젝트 이름 · 한 줄 설명 · 'View project' (bigInfoRef — 투명도는 Hero 가 조절)
 * 카드 전체가 현재 프로젝트의 상세 페이지 링크입니다.
 *
 * Props:
 * @param {object} ref - 크기 · 위치를 조절할 카드 요소 [Optional]
 * @param {Array<object>} projects - 보여줄 프로젝트 목록 [Required]
 * @param {number} slide - 지금 보여줄 프로젝트 순서 [Required]
 * @param {object} smallInfoRef - 작은 카드용 글자 묶음 [Optional]
 * @param {object} bigInfoRef - 화면 가득용 글자 묶음 [Optional]
 * @param {object} sx - 위치 · 크기 스타일 [Optional]
 *
 * Example usage:
 * <FeaturedReel ref={ cardRef } projects={ projects } slide={ 0 } sx={{ position: 'absolute' }} />
 */
function FeaturedReel({ ref, projects, slide, smallInfoRef, bigInfoRef, sx }) {
  const current = projects[slide];
  const total = projects.length;
  const counter = total > 0 ? `${pad(slide + 1)}/${pad(total)}` : '';

  return (
    <Box
      ref={ ref }
      component={ RouterLink }
      to={ current ? `/projects/${current.id}` : '/projects' }
      aria-label={ current ? `Featured work — ${current.title} 자세히 보기` : '프로젝트 보러 가기' }
      sx={{
        display: 'block',
        overflow: 'hidden',
        // 이미지가 오기 전에도 비어 보이지 않도록 잉크색 바탕에 은은한 빛
        background: 'radial-gradient(circle at 60% 55%, #5a5a5a 0%, #1b1b1b 60%, #111 100%)',
        color: 'var(--paper)',
        textDecoration: 'none',
        '&:focus-visible': { outline: '3px solid var(--signal)', outlineOffset: 3 },
        ...sx,
      }}
    >
      { projects.map((project, index) => (
        <Box
          key={ project.id }
          component="img"
          src={ getThumbnailSrc(project.thumbnail_url, 1600) }
          alt=""
          loading={ index === 0 ? 'eager' : 'lazy' }
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'top center',
            opacity: index === slide ? 1 : 0,
            // 보이는 동안 아주 천천히 다가오는 느낌 (켄 번스)
            transform: index === slide ? 'scale(1.06)' : 'scale(1)',
            transition: 'opacity 900ms ease, transform 6s linear',
            '@media (prefers-reduced-motion: reduce)': { transition: 'none', transform: 'none' },
          }}
        />
      )) }

      {/* 글자가 잘 읽히도록 아래쪽을 어둡게 */}
      <Box aria-hidden sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(17,17,17,0.88) 0%, rgba(17,17,17,0.35) 50%, rgba(17,17,17,0.2) 100%)' }} />

      {/* 작은 카드일 때의 글자 */}
      <Box ref={ smallInfoRef } aria-hidden sx={{ position: 'absolute', inset: 0, p: 1.5, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <Box sx={ monoSx }>Featured work</Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 1 }}>
          <Box sx={{ fontWeight: 700, fontSize: '0.85rem', lineHeight: 1.3 }}>{ current?.title }</Box>
          <Box sx={ monoSx }>{ counter }</Box>
        </Box>
      </Box>

      {/* 화면 가득일 때의 글자 */}
      <Box
        ref={ bigInfoRef }
        aria-hidden
        sx={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          px: { xs: 2, sm: 3, md: 5 },
          pb: { xs: 4, md: 6 },
          opacity: 0,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 3,
        }}
      >
        <Box>
          <Box sx={{ ...monoSx, fontSize: '0.8rem' }}>{ `(Featured work — ${counter})` }</Box>
          <Box
            sx={{
              mt: 1.5,
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 'clamp(2.6rem, 8vw, 9rem)',
              lineHeight: 0.95,
              letterSpacing: '-0.04em',
              ...stretchUpSx({ lineHeight: 0.95 }),
            }}
          >
            { current?.title }
          </Box>
          { current?.description && (
            <Box sx={{ mt: 2, maxWidth: 560, fontSize: { xs: '0.95rem', md: '1.1rem' }, lineHeight: 1.6, color: 'rgba(244, 242, 238, 0.85)' }}>
              { current.description }
            </Box>
          ) }
        </Box>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1,
            px: 2.5,
            py: 1.25,
            border: '1px solid var(--paper)',
            borderRadius: 999,
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          View project
          <ArrowOutwardRoundedIcon fontSize="small" />
        </Box>
      </Box>
    </Box>
  );
}

export default FeaturedReel;
