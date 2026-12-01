import { Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import ProjectCarousel from '../components/projects/project-carousel';
import { primaryButtonSx } from '../components/projects/project-button-styles';
import { useProjects } from '../hooks/use-projects';

/**
 * 목록을 불러오는 동안 보여줄 카드 모양 스켈레톤
 */
function CarouselSkeleton() {
  return (
    <Box sx={{ py: 2, display: 'flex', justifyContent: 'center' }} aria-busy="true" aria-label="프로젝트 불러오는 중">
      <Box
        sx={{
          width: { xs: '100%', sm: '64%' },
          border: '1.5px solid var(--cute-border)',
          borderRadius: '24px',
          overflow: 'hidden',
          bgcolor: 'var(--cute-card)',
        }}
      >
        <Skeleton variant="rectangular" animation="wave" sx={{ width: '100%', height: 'auto', aspectRatio: '4 / 3' }} />
        <Stack spacing={ 1.25 } sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Skeleton width="40%" />
          <Skeleton width="60%" height={ 36 } />
          <Skeleton width="85%" />
          <Skeleton width="50%" />
          <Stack direction="row" spacing={ 1 }>
            <Skeleton variant="rounded" height={ 40 } sx={{ flex: 1, borderRadius: 999 }} />
            <Skeleton variant="rounded" height={ 40 } sx={{ flex: 1, borderRadius: 999 }} />
          </Stack>
        </Stack>
      </Box>
    </Box>
  );
}

/**
 * ProjectsPage 컴포넌트
 * Supabase 의 projects 테이블에서 게시된 프로젝트를 불러와 슬라이드로 보여줍니다.
 *
 * Props: 없음
 *
 * Example usage:
 * <ProjectsPage />
 */
function ProjectsPage() {
  const { projects, isLoading, loadError, reload } = useProjects();

  let content;
  if (isLoading) {
    content = <CarouselSkeleton />;
  } else if (loadError) {
    content = (
      <Stack spacing={ 2 } sx={{ alignItems: 'center', py: 6 }}>
        <Typography sx={{ color: 'var(--cute-muted)' }}>{ loadError }</Typography>
        <Button onClick={ reload } sx={ primaryButtonSx }>다시 시도</Button>
      </Stack>
    );
  } else if (projects.length === 0) {
    content = (
      <Typography sx={{ textAlign: 'center', py: 6, color: 'var(--cute-muted)' }}>
        아직 등록된 프로젝트가 없어요.
      </Typography>
    );
  } else {
    content = <ProjectCarousel projects={ projects } />;
  }

  return (
    <Box component="section" sx={{ width: '100%' }}>
      <Stack spacing={ 1 } sx={{ alignItems: 'center', textAlign: 'center', mb: { xs: 1, md: 2 } }}>
        <Box
          component="span"
          sx={{
            px: 1.5,
            py: 0.5,
            borderRadius: 999,
            fontSize: '0.75rem',
            fontWeight: 700,
            letterSpacing: '1px',
            bgcolor: 'var(--cute-accent)',
            color: 'var(--cute-on-accent)',
          }}
        >
          PROJECTS
        </Box>
        <Typography
          component="h1"
          sx={{ m: 0, fontFamily: 'var(--font-cute)', fontSize: { xs: '2rem', md: '2.6rem' }, color: 'var(--cute-ink)' }}
        >
          Projects
        </Typography>
        <Typography sx={{ color: 'var(--color-text-secondary)', fontSize: { xs: '0.9rem', md: '1rem' } }}>
          카드를 옆으로 넘기며 제가 만든 작업물을 살펴보세요 👀
        </Typography>
      </Stack>

      { content }
    </Box>
  );
}

export default ProjectsPage;
