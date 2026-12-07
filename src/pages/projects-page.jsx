import { Box, Button, Skeleton, Stack, Typography, useMediaQuery } from '@mui/material';
import ProjectShowcase from '../components/projects/project-showcase';
import ProjectCardStack from '../components/projects/project-card-stack';
import { primaryButtonSx } from '../components/projects/project-button-styles';
import { useProjects } from '../hooks/use-projects';

/**
 * 목록을 불러오는 동안 보여줄 스켈레톤 (PC: 가운데 세로 카드 / 모바일: 가로 카드 2장)
 */
function ProjectsSkeleton({ isWide }) {
  if (isWide) {
    return (
      <Box aria-busy="true" aria-label="프로젝트 불러오는 중" sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <Skeleton variant="rounded" sx={{ height: 'min(calc(100vh - 300px), 620px)', aspectRatio: '2 / 3', borderRadius: '24px' }} />
      </Box>
    );
  }
  return (
    <Stack spacing={ 1.5 } aria-busy="true" aria-label="프로젝트 불러오는 중">
      <Skeleton variant="rounded" sx={{ width: '100%', height: 'auto', aspectRatio: '16 / 10', borderRadius: '20px' }} />
      <Skeleton variant="rounded" sx={{ width: '100%', height: 'auto', aspectRatio: '16 / 10', borderRadius: '20px' }} />
    </Stack>
  );
}

/**
 * 모바일 · 불러오기 전 상태에서 쓰는 페이지 제목
 * (PC 쇼케이스는 무대 안에 제목이 들어 있어서 따로 그리지 않습니다)
 */
function PageHeader({ count }) {
  return (
    <Stack spacing={ 0.5 } sx={{ mb: 3 }}>
      <Typography component="span" sx={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--cute-muted)' }}>
        (Selected Works)
      </Typography>
      <Typography
        component="h1"
        sx={{ m: 0, fontFamily: 'var(--font-cute)', fontSize: '2.6rem', fontWeight: 400, lineHeight: 1.05, color: 'var(--cute-ink)' }}
      >
        Projects
        { count > 0 && (
          <Box component="sup" sx={{ ml: 1, fontSize: '0.4em', color: 'var(--cute-accent)', verticalAlign: 'super' }}>
            { `(${count})` }
          </Box>
        ) }
      </Typography>
    </Stack>
  );
}

/**
 * ProjectsPage 컴포넌트
 * Supabase 의 projects 테이블에서 게시된 프로젝트를 불러와 보여줍니다.
 * - 태블릿 가로(900px) 이상: 스크롤하면 한 장씩 넘어가는 고정 무대 쇼케이스
 * - 그보다 좁은 화면: 이미지 카드를 세로로 쌓은 목록
 *
 * Props: 없음
 *
 * Example usage:
 * <ProjectsPage />
 */
function ProjectsPage() {
  const isWide = useMediaQuery((theme) => theme.breakpoints.up('md'), { noSsr: true });
  const { projects, isLoading, loadError, reload } = useProjects();
  const hasProjects = !isLoading && !loadError && projects.length > 0;

  if (hasProjects && isWide) {
    return <ProjectShowcase projects={ projects } />;
  }

  let content;
  if (isLoading) {
    content = <ProjectsSkeleton isWide={ isWide } />;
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
    content = <ProjectCardStack projects={ projects } />;
  }

  return (
    <Box component="section" sx={{ width: '100%' }}>
      <PageHeader count={ hasProjects ? projects.length : 0 } />
      { content }
    </Box>
  );
}

export default ProjectsPage;
