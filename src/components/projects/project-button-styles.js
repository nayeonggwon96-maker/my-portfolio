/**
 * Projects 탭 버튼 공통 스타일
 * 누르는 순간 살짝 줄어드는 클릭/터치 피드백을 포함합니다.
 */
const baseButtonSx = {
  borderRadius: 999,
  textTransform: 'none',
  fontWeight: 700,
  px: { xs: 1.5, sm: 2.25 },
  py: 0.9,
  whiteSpace: 'nowrap',
  boxShadow: 'none',
  transition: 'transform 120ms ease, background-color 200ms ease, box-shadow 200ms ease',
  '&:active': { transform: 'scale(0.95)' },
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
    '&:active': { transform: 'none' },
  },
};

/** 채워진 강조 버튼 (Live Demo) */
export const primaryButtonSx = {
  ...baseButtonSx,
  bgcolor: 'var(--cute-accent)',
  color: 'var(--cute-on-accent)',
  '&:hover': {
    bgcolor: 'var(--cute-accent-hover)',
    color: 'var(--cute-on-accent)',
    textDecoration: 'none',
    boxShadow: 'var(--cute-shadow)',
  },
};

/** 테두리 버튼 (View Details, GitHub) */
export const secondaryButtonSx = {
  ...baseButtonSx,
  border: '1.5px solid var(--cute-border)',
  color: 'var(--cute-ink)',
  bgcolor: 'var(--cute-card)',
  '&:hover': {
    bgcolor: 'var(--cute-soft)',
    borderColor: 'var(--cute-accent)',
    color: 'var(--cute-ink)',
    textDecoration: 'none',
  },
};
