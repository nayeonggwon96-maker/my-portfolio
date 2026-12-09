import { Box, Typography } from '@mui/material';
import { stretchUpSx } from '../../utils/stretch-text';

/**
 * SectionHeader 컴포넌트
 * 잡지의 쪽수처럼 섹션 맨 위에 '(02) — ABOUT' 형태의 번호 · 이름과 가로줄을 표시합니다.
 * title 을 주면 그 아래에 큰 제목을 함께 그립니다.
 *
 * Props:
 * @param {string} index - 섹션 번호 (예: '02') [Required]
 * @param {string} label - 섹션 이름 (예: 'About') [Required]
 * @param {React.ReactNode} title - 큰 제목 [Optional]
 * @param {string} titleComponent - 제목 태그 [Optional, 기본값: 'h2']
 * @param {string} id - 제목 요소의 id (aria-labelledby 연결용) [Optional]
 * @param {boolean} isInverse - 어두운 배경 위에 놓일 때 true [Optional, 기본값: false]
 *
 * Example usage:
 * <SectionHeader index="02" label="About" title="Look. Work. Talk." />
 */
function SectionHeader({ index, label, title, titleComponent = 'h2', id, isInverse = false }) {
  const ink = isInverse ? 'var(--paper)' : 'var(--ink)';
  const quiet = isInverse ? 'rgba(244, 242, 238, 0.6)' : 'var(--graphite)';

  return (
    <Box sx={{ mb: { xs: 4, md: 6 } }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          pb: 1.5,
          borderBottom: '1px solid',
          borderColor: isInverse ? 'rgba(244, 242, 238, 0.25)' : 'var(--line)',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.75rem',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: quiet,
        }}
      >
        <span>{ `(${index})` }</span>
        <span aria-hidden>—</span>
        <span>{ label }</span>
      </Box>

      { title && (
        <Typography
          id={ id }
          component={ titleComponent }
          sx={{
            m: 0,
            mt: { xs: 3, md: 4 },
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: { xs: '2.4rem', sm: '3.2rem', md: '4.2rem' },
            lineHeight: 1,
            letterSpacing: '-0.03em',
            color: ink,
            ...stretchUpSx(),
          }}
        >
          { title }
        </Typography>
      ) }
    </Box>
  );
}

export default SectionHeader;
