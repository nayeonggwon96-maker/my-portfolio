import { Box, Button, Skeleton, Stack, Typography, useMediaQuery } from '@mui/material';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { SKILLS, projectsForSkill } from '../components/landing/skills/skill-data';
import ProjectShowcase from '../components/projects/project-showcase';
import ProjectCardStack from '../components/projects/project-card-stack';
import { primaryButtonSx } from '../components/projects/project-button-styles';
import { useProjects } from '../hooks/use-projects';
import { stretchUpSx } from '../utils/stretch-text';

/**
 * 목록을 불러오는 동안 보여줄 스켈레톤 (PC: 가운데 세로 카드 / 모바일: 가로 카드 2장)
 */
function ProjectsSkeleton({ isWide }) {
  if (isWide) {
    return (
      <Box aria-busy="true" aria-label="프로젝트 불러오는 중" sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <Skeleton variant="rounded" sx={{ height: 'min(calc(100vh - 300px), 620px)', aspectRatio: '2 / 3', borderRadius: '4px' }} />
      </Box>
    );
  }
  return (
    <Stack spacing={ 1.5 } aria-busy="true" aria-label="프로젝트 불러오는 중">
      <Skeleton variant="rounded" sx={{ width: '100%', height: 'auto', aspectRatio: '16 / 10', borderRadius: '4px' }} />
      <Skeleton variant="rounded" sx={{ width: '100%', height: 'auto', aspectRatio: '16 / 10', borderRadius: '4px' }} />
    </Stack>
  );
}

/**
 * 모바일 · 불러오기 전 상태에서 쓰는 페이지 제목
 * (PC 쇼케이스는 무대 안에 제목이 들어 있어서 따로 그리지 않습니다)
 */
function PageHeader({ count, filter }) {
  return (
    <Stack spacing={ 0.5 } sx={{ mb: 3 }}>
      <Typography component="span" sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--graphite)' }}>
        (Selected Works)
      </Typography>
      <Typography
        component="h1"
        sx={{ m: 0, fontFamily: 'var(--font-display)', fontSize: '2.8rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1, color: 'var(--ink)', ...stretchUpSx() }}
      >
        Projects
        { count > 0 && (
          <Box component="sup" sx={{ ml: 1, fontSize: '0.4em', fontFamily: 'var(--font-mono)', fontWeight: 400, color: 'var(--graphite)', verticalAlign: 'super' }}>
            { `(${count})` }
          </Box>
        ) }
      </Typography>
      { filter }
    </Stack>
  );
}

/**
 * TechFilterChip 컴포넌트
 * 스킬 영수증에서 기술을 눌러 들어왔을 때 '현재 필터'를 보여주고, × 로 해제합니다.
 *
 * Props:
 * @param {string} name - 기술 이름 [Required]
 */
function TechFilterChip({ name }) {
  return (
    <Box
      component={ RouterLink }
      to="/projects"
      aria-label={ `${name} 필터 해제` }
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        alignSelf: 'flex-start',
        px: 1.25,
        py: 0.4,
        border: '1px solid var(--signal)',
        borderRadius: 999,
        fontFamily: 'var(--font-mono)',
        fontSize: '0.72rem',
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        color: 'var(--ink)',
        '&:hover': { color: 'var(--ink)', textDecoration: 'none', bgcolor: 'var(--paper-deep)' },
      }}
    >
      { `Tech: ${name}` }
      <CloseRoundedIcon sx={{ fontSize: 14 }} />
    </Box>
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
  const { projects: allProjects, isLoading, loadError, reload } = useProjects();
  const [searchParams] = useSearchParams();

  // ?tech=react 처럼 들어오면 그 기술을 쓴 프로젝트만 보여줍니다. (스킬 영수증에서 연결)
  const techSkill = SKILLS.find((skill) => skill.id === searchParams.get('tech'));
  const projects = techSkill ? projectsForSkill(techSkill, allProjects) : allProjects;
  const filterChip = techSkill ? <TechFilterChip name={ techSkill.name } /> : null;
  const hasProjects = !isLoading && !loadError && projects.length > 0;

  if (hasProjects && isWide) {
    // 필터가 바뀌면 쇼케이스를 처음부터 다시 그립니다.
    return <ProjectShowcase key={ techSkill?.id ?? 'all' } projects={ projects } headerExtra={ filterChip } />;
  }

  let content;
  if (isLoading) {
    content = <ProjectsSkeleton isWide={ isWide } />;
  } else if (loadError) {
    content = (
      <Stack spacing={ 2 } sx={{ alignItems: 'center', py: 6 }}>
        <Typography sx={{ color: 'var(--graphite)' }}>{ loadError }</Typography>
        <Button onClick={ reload } sx={ primaryButtonSx }>다시 시도</Button>
      </Stack>
    );
  } else if (projects.length === 0) {
    content = (
      <Typography sx={{ textAlign: 'center', py: 6, color: 'var(--graphite)' }}>
        아직 등록된 프로젝트가 없어요.
      </Typography>
    );
  } else {
    content = <ProjectCardStack projects={ projects } />;
  }

  return (
    <Box component="section" sx={{ width: '100%' }}>
      <PageHeader count={ hasProjects ? projects.length : 0 } filter={ filterChip } />
      { content }
    </Box>
  );
}

export default ProjectsPage;
