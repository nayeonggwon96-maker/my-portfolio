import { Box, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { getThumbnailSrc } from '../../utils/thumbnail';

/**
 * ProjectCardStack 컴포넌트 (모바일용)
 * 프로젝트를 이미지 카드로 세로로 쌓아 보여줍니다.
 * 카드 위쪽에 제목, 아래쪽에 기간 · 기술 스택이 이미지 위에 겹쳐 표시되고,
 * 카드를 누르면 상세 페이지로 이동합니다.
 *
 * Props:
 * @param {Array<object>} projects - 프로젝트 목록 (1개 이상) [Required]
 *
 * Example usage:
 * <ProjectCardStack projects={ projects } />
 */
function ProjectCardStack({ projects }) {
  return (
    <Box component="ul" aria-label="프로젝트 목록" sx={{ display: 'grid', gap: 1.5, m: 0, p: 0, listStyle: 'none' }}>
      { projects.map((project, index) => {
        const src = getThumbnailSrc(project.thumbnail_url, 800);
        const meta = [project.period, project.tech_stack?.join(', ')].filter(Boolean);

        return (
          <li key={ project.id }>
            <Box
              component={ RouterLink }
              to={ `/projects/${project.id}` }
              sx={{
                position: 'relative',
                display: 'block',
                aspectRatio: '16 / 10',
                overflow: 'hidden',
                borderRadius: '4px',
                border: '1px solid var(--line)',
                bgcolor: 'var(--paper-deep)',
                color: '#FFFFFF',
                '&:hover': { color: '#FFFFFF', textDecoration: 'none' },
                '&:active .stack-cover': { transform: 'scale(1.03)' },
                '&:focus-visible': { outline: '2px solid var(--signal)', outlineOffset: 3 },
              }}
            >
              { src && (
                <Box
                  component="img"
                  className="stack-cover"
                  src={ src }
                  alt=""
                  loading={ index === 0 ? 'eager' : 'lazy' }
                  decoding="async"
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'top center',
                    transition: 'transform 400ms ease',
                    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                  }}
                />
              ) }

              {/* 위·아래 글자가 잘 보이도록 가장자리를 어둡게 */}
              <Box
                aria-hidden
                sx={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(17, 17, 17, 0.8) 0%, rgba(17, 17, 17, 0.3) 40%, rgba(17, 17, 17, 0.3) 55%, rgba(17, 17, 17, 0.85) 100%)',
                }}
              />

              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  p: 1.75,
                  textAlign: 'center',
                }}
              >
                <Typography
                  component="h2"
                  sx={{ m: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.5rem', lineHeight: 1.1, letterSpacing: '-0.02em' }}
                >
                  { project.title }
                </Typography>
                <Box>
                  { meta.map((line) => (
                    <Typography key={ line } sx={{ fontSize: '0.8rem', fontWeight: 600, lineHeight: 1.5 }}>
                      { line }
                    </Typography>
                  )) }
                </Box>
              </Box>
            </Box>
          </li>
        );
      }) }
    </Box>
  );
}

export default ProjectCardStack;
