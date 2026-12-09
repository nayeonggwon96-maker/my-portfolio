import { useEffect } from 'react';
import { Box, Button, LinearProgress, Skeleton, Stack, Typography } from '@mui/material';
import { Link as RouterLink, useParams } from 'react-router-dom';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import GitHubIcon from '@mui/icons-material/GitHub';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ProjectThumbnail from '../components/projects/project-thumbnail';
import ProjectMeta from '../components/projects/project-meta';
import TechStackBadges from '../components/projects/tech-stack-badges';
import NextProjectLink from '../components/projects/next-project-link';
import { primaryButtonSx, secondaryButtonSx } from '../components/projects/project-button-styles';
import { useProject } from '../hooks/use-projects';
import { stretchUpSx } from '../utils/stretch-text';

/** 상세 페이지 소제목 스타일 */
const sectionTitleSx = {
  m: 0,
  mb: 1.25,
  fontFamily: 'var(--font-mono)',
  fontSize: '0.75rem',
  fontWeight: 500,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--ink)',
};

/**
 * 목록으로 돌아가는 링크
 */
function BackLink() {
  return (
    <Button
      component={ RouterLink }
      to="/projects"
      startIcon={ <ArrowBackRoundedIcon /> }
      sx={{
        alignSelf: 'flex-start',
        textTransform: 'none',
        fontWeight: 600,
        color: 'var(--graphite)',
        '&:hover': { color: 'var(--ink)', bgcolor: 'var(--paper-deep)', textDecoration: 'none' },
      }}
    >
      프로젝트 목록
    </Button>
  );
}

/**
 * ProjectDetailPage 컴포넌트
 * View Details 버튼으로 들어오는 프로젝트 상세 설명 페이지입니다. (경로: /projects/:projectId)
 *
 * Props: 없음 (URL 의 projectId 사용)
 *
 * Example usage:
 * <Route path="/projects/:projectId" element={ <ProjectDetailPage /> } />
 */
function ProjectDetailPage() {
  const { projectId } = useParams();
  const { project, nextProject, isLoading, loadError, reload } = useProject(projectId);

  // 상세 페이지에 들어오면 맨 위부터 보이도록 합니다.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [projectId]);

  if (isLoading) {
    return (
      <Stack spacing={ 2 } aria-busy="true" aria-label="프로젝트 불러오는 중">
        <Skeleton width={ 120 } />
        <Skeleton variant="rounded" sx={{ width: '100%', height: 'auto', aspectRatio: '4 / 3', borderRadius: '4px' }} />
        <Skeleton width="50%" height={ 48 } />
        <Skeleton width="90%" />
        <Skeleton width="80%" />
      </Stack>
    );
  }

  if (loadError || !project) {
    return (
      <Stack spacing={ 2 } sx={{ alignItems: 'center', textAlign: 'center', py: 6 }}>
        <Typography sx={{ color: 'var(--graphite)' }}>
          { loadError || '해당 프로젝트를 찾을 수 없어요.' }
        </Typography>
        <Stack direction="row" spacing={ 1 }>
          { loadError && <Button onClick={ reload } sx={ primaryButtonSx }>다시 시도</Button> }
          <Button component={ RouterLink } to="/projects" sx={ secondaryButtonSx }>목록으로</Button>
        </Stack>
      </Stack>
    );
  }

  const hasContribution = project.contribution !== null && project.contribution !== undefined;

  return (
    <Stack component="article" spacing={ 4 } sx={{ width: '100%', maxWidth: 1080, mx: 'auto' }}>
      <BackLink />

      <Box
        sx={{
          borderRadius: '4px',
          overflow: 'hidden',
          border: '1px solid var(--line)',
        }}
      >
        <ProjectThumbnail thumbnailUrl={ project.thumbnail_url } title={ project.title } width={ 1024 } isPriority />
      </Box>

      <Stack spacing={ 1.5 }>
        <ProjectMeta category={ project.category } period={ project.period } />
        <Typography
          component="h1"
          sx={{ m: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: { xs: '2.4rem', md: '4rem' }, lineHeight: 1, letterSpacing: '-0.035em', color: 'var(--ink)', ...stretchUpSx() }}
        >
          { project.title }
        </Typography>
        <Typography sx={{ fontSize: { xs: '1rem', md: '1.1rem' }, color: 'var(--color-text-secondary)' }}>
          { project.description }
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={ 1 } sx={{ pt: 1 }}>
          <Button
            component="a"
            href={ project.detail_url }
            target="_blank"
            rel="noopener noreferrer"
            disabled={ !project.detail_url }
            endIcon={ <OpenInNewRoundedIcon /> }
            sx={ primaryButtonSx }
          >
            Live Demo
          </Button>
          { project.github_url && (
            <Button
              component="a"
              href={ project.github_url }
              target="_blank"
              rel="noopener noreferrer"
              startIcon={ <GitHubIcon /> }
              sx={ secondaryButtonSx }
            >
              GitHub
            </Button>
          ) }
        </Stack>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' },
          gap: { xs: 4, md: 6 },
          pt: { xs: 3, md: 4 },
          borderTop: '1px solid var(--ink)',
        }}
      >
        <Stack spacing={ 3 }>
          { project.long_description && (
            <Box>
              <Typography component="h2" sx={ sectionTitleSx }>프로젝트 소개</Typography>
              <Typography sx={{ lineHeight: 1.8, color: 'var(--ink)', whiteSpace: 'pre-wrap' }}>
                { project.long_description }
              </Typography>
            </Box>
          ) }

          { project.features?.length > 0 && (
            <Box>
              <Typography component="h2" sx={ sectionTitleSx }>주요 기능</Typography>
              <Stack component="ul" spacing={ 1 } sx={{ m: 0, p: 0, listStyle: 'none' }}>
                { project.features.map((feature) => (
                  <Stack component="li" key={ feature } direction="row" spacing={ 1 } sx={{ alignItems: 'center' }}>
                    <CheckCircleRoundedIcon sx={{ fontSize: '1.1rem', color: 'var(--ink)' }} aria-hidden />
                    <Typography sx={{ color: 'var(--ink)' }}>{ feature }</Typography>
                  </Stack>
                )) }
              </Stack>
            </Box>
          ) }
        </Stack>

        <Stack spacing={ 3 }>
          <Box>
            <Typography component="h2" sx={ sectionTitleSx }>기술 스택</Typography>
            <TechStackBadges items={ project.tech_stack } size="medium" />
          </Box>

          { hasContribution && (
            <Box>
              <Typography component="h2" sx={ sectionTitleSx }>기여도</Typography>
              <Stack direction="row" spacing={ 1.5 } sx={{ alignItems: 'center' }}>
                <LinearProgress
                  variant="determinate"
                  value={ project.contribution }
                  aria-label="기여도"
                  sx={{
                    flex: 1,
                    height: 10,
                    borderRadius: 999,
                    bgcolor: 'var(--line)',
                    '& .MuiLinearProgress-bar': { borderRadius: 999, bgcolor: 'var(--ink)' },
                  }}
                />
                <Typography sx={{ fontWeight: 700, color: 'var(--ink)' }}>{ `${project.contribution}%` }</Typography>
              </Stack>
            </Box>
          ) }
        </Stack>
      </Box>

      { nextProject && <NextProjectLink project={ nextProject } /> }
    </Stack>
  );
}

export default ProjectDetailPage;
