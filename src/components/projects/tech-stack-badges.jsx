import { Box } from '@mui/material';

/** 뱃지 배경색 (index.css 의 --note-* 변수, 다크모드 자동 대응) */
const BADGE_COLORS = [
  'var(--note-pink)',
  'var(--note-lavender)',
  'var(--note-mint)',
  'var(--note-butter)',
  'var(--note-lime)',
];

/**
 * TechStackBadges 컴포넌트
 * 기술 스택 배열을 둥근 파스텔 뱃지 목록으로 보여줍니다.
 *
 * Props:
 * @param {string[]} items - 기술 스택 이름 목록 [Required]
 * @param {'small'|'medium'} size - 뱃지 크기 [Optional, 기본값: 'small']
 *
 * Example usage:
 * <TechStackBadges items={ ['React', 'Supabase'] } />
 */
function TechStackBadges({ items, size = 'small' }) {
  if (!items?.length) return null;

  return (
    <Box
      component="ul"
      aria-label="기술 스택"
      sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, m: 0, p: 0, listStyle: 'none' }}
    >
      { items.map((item, index) => (
        <Box
          component="li"
          key={ item }
          sx={{
            px: size === 'small' ? 1.25 : 1.5,
            py: size === 'small' ? 0.4 : 0.6,
            borderRadius: 999,
            bgcolor: BADGE_COLORS[index % BADGE_COLORS.length],
            color: 'var(--cute-ink)',
            fontSize: size === 'small' ? '0.75rem' : '0.85rem',
            fontWeight: 600,
            lineHeight: 1.4,
            whiteSpace: 'nowrap',
          }}
        >
          { item }
        </Box>
      )) }
    </Box>
  );
}

export default TechStackBadges;
