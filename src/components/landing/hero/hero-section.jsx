import { Box, Button, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import EditNoteRoundedIcon from '@mui/icons-material/EditNoteRounded';
import { primaryButtonSx, secondaryButtonSx } from '../../projects/project-button-styles';
import { PROFILE } from './profile-data';

/**
 * 같은 페이지의 Contact 섹션으로 부드럽게 스크롤합니다.
 * HashRouter 는 주소의 # 을 페이지 이동에 쓰기 때문에 <a href="#contact"> 대신 직접 스크롤합니다.
 */
function scrollToContact() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('contact')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
}

/**
 * HeroSection 컴포넌트
 * Home 페이지 첫 화면입니다.
 * (Hello, World) 라벨 → 한글 이름(큰 제목) + 영문 이름 → 한 줄 소개 → 보조 설명 → 버튼 2개 순서로 표시합니다.
 *
 * Props: 없음 (내용은 profile-data.js 의 PROFILE 에서 수정)
 *
 * Example usage:
 * <HeroSection />
 */
function HeroSection() {
  return (
    <Box
      component="section"
      aria-labelledby="hero-title"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        background: 'var(--gradient-hero)',
        border: '2px solid var(--cute-border)',
        borderRadius: '36px',
        px: { xs: 3, md: 6 },
        py: { xs: 6, md: 9 },
        color: 'var(--cute-ink)',
      }}
    >
      {/* 장식용 반짝이 (화면 낭독기에서는 숨김) */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: { xs: 20, md: 36 },
          right: { xs: 24, md: 48 },
          fontSize: { xs: '1.75rem', md: '2.5rem' },
          opacity: 0.85,
          userSelect: 'none',
        }}
      >
        ✨
      </Box>

      <Typography
        component="span"
        sx={{ display: 'block', mb: 1.5, fontSize: { xs: '0.9rem', md: '1rem' }, fontWeight: 700, color: 'var(--cute-muted)' }}
      >
        (Hello, World)
      </Typography>

      <Typography
        id="hero-title"
        component="h1"
        sx={{
          m: 0,
          fontFamily: 'var(--font-cute)',
          fontWeight: 400,
          fontSize: { xs: '3.2rem', sm: '4rem', md: '5rem' },
          lineHeight: 1.05,
          color: 'var(--cute-ink)',
        }}
      >
        { PROFILE.nameKo }
        <Box
          component="span"
          lang="en"
          sx={{
            display: 'block',
            mt: 1,
            fontFamily: '"Roboto", sans-serif',
            fontSize: { xs: '1rem', md: '1.2rem' },
            fontWeight: 700,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: 'var(--color-link)',
          }}
        >
          { PROFILE.nameEn }
        </Box>
      </Typography>

      <Typography
        sx={{
          mt: { xs: 3, md: 4 },
          maxWidth: 560,
          fontFamily: 'var(--font-cute)',
          fontSize: { xs: '1.35rem', md: '1.7rem' },
          lineHeight: 1.4,
          color: 'var(--cute-ink)',
          wordBreak: 'keep-all',
        }}
      >
        { PROFILE.tagline }
      </Typography>

      <Typography
        sx={{
          mt: 1.5,
          maxWidth: 560,
          fontSize: { xs: '0.95rem', md: '1.05rem' },
          lineHeight: 1.7,
          color: 'var(--color-text-secondary)',
          wordBreak: 'keep-all',
        }}
      >
        { PROFILE.summary }
      </Typography>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={ 1.25 } sx={{ mt: { xs: 4, md: 5 } }}>
        <Button
          component={ RouterLink }
          to="/projects"
          endIcon={ <ArrowForwardRoundedIcon /> }
          sx={{ ...primaryButtonSx, px: 3, py: 1.25 }}
        >
          프로젝트 보기
        </Button>
        <Button
          onClick={ scrollToContact }
          endIcon={ <EditNoteRoundedIcon /> }
          sx={{ ...secondaryButtonSx, px: 3, py: 1.25 }}
        >
          쪽지 남기기
        </Button>
      </Stack>
    </Box>
  );
}

export default HeroSection;
