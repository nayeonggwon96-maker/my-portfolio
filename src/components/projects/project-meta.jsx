import { Box, Stack, Typography } from '@mui/material';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import VolunteerActivismOutlinedIcon from '@mui/icons-material/VolunteerActivismOutlined';

/**
 * ProjectMeta 컴포넌트
 * 카테고리 뱃지 + 제작 기간 + 기여도를 한 줄로 보여줍니다.
 *
 * Props:
 * @param {string} category - 카테고리 [Optional]
 * @param {string} period - 제작 기간 (예: '2026.11') [Optional]
 * @param {number} contribution - 기여도(0~100) [Optional]
 *
 * Example usage:
 * <ProjectMeta category="웹 커뮤니티" period="2026.11" contribution={ 100 } />
 */
function ProjectMeta({ category, period, contribution }) {
  const hasContribution = contribution !== null && contribution !== undefined;

  return (
    <Stack
      direction="row"
      sx={{ flexWrap: 'wrap', alignItems: 'center', columnGap: 1.5, rowGap: 0.75 }}
    >
      { category && (
        <Box
          component="span"
          sx={{
            px: 1.25,
            py: 0.25,
            borderRadius: 999,
            border: '1px solid var(--ink)',
            color: 'var(--ink)',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.7rem',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          { category }
        </Box>
      ) }

      { period && (
        <Typography
          component="span"
          sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: '0.8rem', color: 'var(--graphite)' }}
        >
          <CalendarMonthOutlinedIcon sx={{ fontSize: '1rem' }} aria-hidden />
          { period }
        </Typography>
      ) }

      { hasContribution && (
        <Typography
          component="span"
          sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: '0.8rem', color: 'var(--graphite)' }}
        >
          <VolunteerActivismOutlinedIcon sx={{ fontSize: '1rem' }} aria-hidden />
          { `기여도 ${contribution}%` }
        </Typography>
      ) }
    </Stack>
  );
}

export default ProjectMeta;
