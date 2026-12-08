import { Box, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ProjectThumbnail from './project-thumbnail';

/**
 * NextProjectLink 컴포넌트
 * 상세 페이지 맨 아래에서 다음 프로젝트로 바로 넘어가는 큰 링크입니다.
 * 목록으로 돌아가지 않고도 작업물을 이어서 볼 수 있습니다.
 *
 * Props:
 * @param {object} project - 다음 프로젝트 데이터 [Required]
 *
 * Example usage:
 * <NextProjectLink project={ nextProject } />
 */
function NextProjectLink({ project }) {
  return (
    <Box
      component={ RouterLink }
      to={ `/projects/${project.id}` }
      aria-label={ `다음 프로젝트: ${project.title}` }
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 2, sm: 3 },
        pt: { xs: 3, md: 4 },
        borderTop: '1px solid var(--ink)',
        color: 'var(--ink)',
        '&:hover': { color: 'var(--ink)', textDecoration: 'none' },
        '&:focus-visible': { outline: '2px solid var(--signal)', outlineOffset: 4, borderRadius: '4px' },
        '@media (hover: hover) and (pointer: fine)': {
          '&:hover .next-project-title': { transform: 'translateX(10px)' },
          '&:hover .next-project-arrow': { color: 'var(--signal)', transform: 'translateX(6px)' },
          '&:hover .project-thumbnail-image': { transform: 'scale(1.06)' },
        },
        '@media (prefers-reduced-motion: reduce)': {
          '& .next-project-title, & .next-project-arrow': { transition: 'none' },
        },
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ mb: 0.5, fontFamily: 'var(--font-mono)', fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--graphite)' }}>
          (Next project)
        </Typography>
        <Typography
          component="span"
          className="next-project-title"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1,
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            fontSize: { xs: '1.7rem', md: '2.6rem' },
            lineHeight: 1.2,
            wordBreak: 'keep-all',
            transition: 'transform 350ms cubic-bezier(0.22, 0.8, 0.24, 1), color 250ms ease',
          }}
        >
          { project.title }
          <ArrowForwardRoundedIcon
            className="next-project-arrow"
            aria-hidden
            sx={{ fontSize: '0.8em', transition: 'transform 350ms ease' }}
          />
        </Typography>
      </Box>

      <ProjectThumbnail
        thumbnailUrl={ project.thumbnail_url }
        title={ project.title }
        width={ 400 }
        sx={{
          flex: '0 0 auto',
          width: { xs: 104, sm: 200 },
          borderRadius: '4px',
          border: '1px solid var(--line)',
        }}
      />
    </Box>
  );
}

export default NextProjectLink;
