import { Box, Button, Skeleton, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import SectionHeader from '../../ui/section-header';
import ProjectThumbnail from '../../projects/project-thumbnail';
import { secondaryButtonSx } from '../../projects/project-button-styles';
import { useProjects } from '../../../hooks/use-projects';

/**
 * SelectedWorks 컴포넌트
 * Home 의 (04) Projects 섹션입니다. 잡지 목차처럼 프로젝트를 한 줄씩 나열하고,
 * 마우스를 올리면 그 줄의 썸네일이 오른쪽에 나타납니다. 전체 쇼케이스는 /projects 에서 봅니다.
 *
 * Props: 없음
 *
 * Example usage:
 * <SelectedWorks />
 */
function SelectedWorks() {
  const { projects, isLoading } = useProjects();

  return (
    <Box component="section" id="works" aria-labelledby="works-title">
      <SectionHeader index="04" label="Selected works" id="works-title" title="SELECTED WORKS" />

      <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', borderTop: '1px solid var(--ink)' }}>
        { isLoading && [0, 1].map((key) => (
          <li key={ key }><Skeleton variant="rectangular" sx={{ height: 96, my: 0.5 }} /></li>
        )) }
        { projects.map((project, index) => (
          <li key={ project.id }>
            <Box
              component={ RouterLink }
              to={ `/projects/${project.id}` }
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '40px 1fr auto', md: '64px 1fr 220px 160px' },
                alignItems: 'center',
                gap: { xs: 1.5, md: 3 },
                py: { xs: 2.5, md: 3.5 },
                borderBottom: '1px solid var(--line)',
                color: 'var(--ink)',
                '&:hover': { color: 'var(--ink)', textDecoration: 'none' },
                '&:hover .works-title': { transform: 'translateX(8px)' },
                '&:hover .works-arrow': { color: 'var(--signal)', transform: 'rotate(45deg)' },
                '&:hover .works-thumb': { opacity: 1, transform: 'scale(1)' },
                '@media (prefers-reduced-motion: reduce)': { '& *': { transition: 'none !important' } },
              }}
            >
              <Box sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--graphite)' }}>
                { `(${String(index + 1).padStart(2, '0')})` }
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  component="h3"
                  className="works-title"
                  sx={{
                    m: 0,
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: { xs: '1.6rem', md: '2.8rem' },
                    lineHeight: 1.05,
                    letterSpacing: '-0.03em',
                    transition: 'transform 350ms cubic-bezier(0.22, 0.8, 0.24, 1)',
                  }}
                >
                  { project.title }
                </Typography>
                <Typography sx={{ mt: 0.75, fontFamily: 'var(--font-mono)', fontSize: '0.72rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--graphite)' }}>
                  { [project.category, project.period].filter(Boolean).join(' · ') }
                </Typography>
              </Box>
              {/* 마우스를 올렸을 때만 나타나는 썸네일 (PC 전용) */}
              <Box
                className="works-thumb"
                aria-hidden
                sx={{ display: { xs: 'none', md: 'block' }, opacity: 0, transform: 'scale(0.94)', transition: 'opacity 300ms ease, transform 300ms ease' }}
              >
                <ProjectThumbnail thumbnailUrl={ project.thumbnail_url } title={ project.title } width={ 400 } sx={{ width: '100%', borderRadius: '2px' }} />
              </Box>
              <ArrowOutwardRoundedIcon className="works-arrow" sx={{ justifySelf: 'end', fontSize: { xs: 24, md: 36 }, transition: 'transform 300ms ease, color 200ms ease' }} />
            </Box>
          </li>
        )) }
      </Box>

      <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
        <Button component={ RouterLink } to="/projects" endIcon={ <ArrowOutwardRoundedIcon /> } sx={ secondaryButtonSx }>
          All works
        </Button>
      </Box>
    </Box>
  );
}

export default SelectedWorks;
