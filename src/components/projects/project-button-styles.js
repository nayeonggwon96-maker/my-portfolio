/**
 * 공통 버튼 스타일 (모노톤)
 * - primary: 잉크로 채운 버튼 / secondary: 잉크 테두리 버튼
 * 누르는 순간 살짝 줄어드는 클릭/터치 피드백을 포함합니다.
 */
const baseButtonSx = {
  borderRadius: 999,
  textTransform: 'none',
  fontWeight: 600,
  letterSpacing: '-0.01em',
  px: { xs: 1.75, sm: 2.5 },
  py: 0.9,
  whiteSpace: 'nowrap',
  boxShadow: 'none',
  transition: 'transform 120ms ease, background-color 200ms ease, color 200ms ease, border-color 200ms ease',
  '&:active': { transform: 'scale(0.96)' },
  '&:hover': { textDecoration: 'none', boxShadow: 'none' },
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
    '&:active': { transform: 'none' },
  },
};

/** 채워진 강조 버튼 */
export const primaryButtonSx = {
  ...baseButtonSx,
  bgcolor: 'var(--ink)',
  color: 'var(--paper)',
  border: '1px solid var(--ink)',
  '&:hover': { ...baseButtonSx['&:hover'], bgcolor: 'var(--ink)', color: 'var(--signal)' },
  '&.Mui-disabled': { bgcolor: 'var(--line)', borderColor: 'var(--line)', color: 'var(--graphite)' },
};

/** 테두리 버튼 */
export const secondaryButtonSx = {
  ...baseButtonSx,
  bgcolor: 'transparent',
  color: 'var(--ink)',
  border: '1px solid var(--ink)',
  '&:hover': { ...baseButtonSx['&:hover'], bgcolor: 'var(--ink)', color: 'var(--paper)' },
};
