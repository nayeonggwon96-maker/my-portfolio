import { memo } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ProjectThumbnail from './project-thumbnail';
import ProjectMeta from './project-meta';
import TechStackBadges from './tech-stack-badges';
import { primaryButtonSx, secondaryButtonSx } from './project-button-styles';

/**
 * ProjectCard 컴포넌트
 * 슬라이드 한 장에 들어가는 프로젝트 카드입니다.
 * 썸네일(4:3) → 카테고리·기간·기여도 → 제목 → 한 줄 설명 → 기술 스택 → 버튼 순서로 표시합니다.
 * 가운데(활성) 카드일 때만 마우스 호버 시 확대 + 그림자 효과가 적용됩니다.
 *
 * Props:
 * @param {object} project - 프로젝트 데이터 [Required]
 * @param {boolean} isActive - 가운데에 보이는 카드인지 여부 [Optional, 기본값: false]
 * @param {boolean} isPriority - 썸네일을 먼저 내려받을지 여부 [Optional, 기본값: false]
 *
 * Example usage:
 * <ProjectCard project={ project } isActive />
 */
function ProjectCard({ project, isActive = false, isPriority = false }) {
  return (
    <Box
      component="article"
      aria-label={ project.title }
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'var(--cute-card)',
        border: '1.5px solid var(--cute-border)',
        borderRadius: '24px',
        overflow: 'hidden',
        boxShadow: isActive ? 'var(--cute-shadow)' : 'none',
        transition: 'transform 300ms ease, box-shadow 300ms ease',
        '@media (hover: hover)': isActive
          ? {
            '&:hover': {
              transform: 'scale(1.02)',
              boxShadow: '0 16px 40px rgba(255, 145, 195, 0.32)',
            },
            '&:hover .project-thumbnail-image': { transform: 'scale(1.05)' },
          }
          : {},
        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
      }}
    >
      <ProjectThumbnail
        thumbnailUrl={ project.thumbnail_url }
        title={ project.title }
        isPriority={ isPriority }
      />

      <Stack spacing={ 1.25 } sx={{ flex: 1, p: { xs: 2, sm: 2.5 } }}>
        <ProjectMeta
          category={ project.category }
          period={ project.period }
          contribution={ project.contribution }
        />

        <Typography
          component="h2"
          sx={{
            m: 0,
            fontFamily: 'var(--font-cute)',
            fontSize: { xs: '1.35rem', sm: '1.6rem' },
            lineHeight: 1.25,
            color: 'var(--cute-ink)',
          }}
        >
          { project.title }
        </Typography>

        <Typography
          title={ project.description }
          sx={{
            fontSize: { xs: '0.9rem', sm: '0.95rem' },
            color: 'var(--color-text-secondary)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          { project.description }
        </Typography>

        <TechStackBadges items={ project.tech_stack } />

        <Stack
          direction="row"
          spacing={ 1 }
          sx={{
            pt: { xs: 2, sm: 2.5 },
            mt: 'auto !important',
            // 모바일의 좁은 카드에서는 글자가 한 줄에 들어가도록 아이콘을 숨깁니다.
            '& .MuiButton-endIcon': { display: { xs: 'none', sm: 'inherit' } },
          }}
        >
          <Button
            component="a"
            href={ project.detail_url }
            target="_blank"
            rel="noopener noreferrer"
            disabled={ !project.detail_url }
            endIcon={ <OpenInNewRoundedIcon /> }
            sx={{ ...primaryButtonSx, flex: 1 }}
          >
            Live Demo
          </Button>
          <Button
            component={ RouterLink }
            to={ `/projects/${project.id}` }
            endIcon={ <ArrowForwardRoundedIcon /> }
            sx={{ ...secondaryButtonSx, flex: 1 }}
          >
            View Details
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}

// 슬라이드를 넘길 때 내용이 그대로인 카드는 다시 그리지 않습니다.
export default memo(ProjectCard);
