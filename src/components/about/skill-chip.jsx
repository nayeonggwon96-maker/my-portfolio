import { Box, Tooltip } from '@mui/material';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import SkillIcon from './skill-icon';

/**
 * SkillChip 컴포넌트
 * 스킬 하나를 '로고 + 이름' 알약 모양으로 간단히 보여줍니다. 숙련도 숫자는 보여주지 않습니다.
 * 메인 스킬이면 이름 옆에 ★ 가 붙습니다.
 *
 * Props:
 * @param {object} skill - { id, icon, name, isMain } [Required]
 *
 * Example usage:
 * <SkillChip skill={ skillsData[0] } />
 */
function SkillChip({ skill }) {
  return (
    <Box
      component="li"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1.25,
        py: 0.75,
        pl: 0.75,
        pr: 2,
        border: '1px solid var(--ink)',
        borderRadius: 999,
        bgcolor: 'var(--paper)',
        transition: 'transform 200ms ease, box-shadow 200ms ease',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: '3px 3px 0 var(--signal)' },
        '@media (prefers-reduced-motion: reduce)': { transition: 'none', '&:hover': { transform: 'none' } },
      }}
    >
      <Box sx={{ '& > div': { borderRadius: '50%' } }}>
        <SkillIcon icon={ skill.icon } size={ 36 } />
      </Box>
      <Box component="span" sx={{ fontWeight: 700, fontSize: { xs: '0.98rem', md: '1.05rem' }, letterSpacing: '-0.02em' }}>
        { skill.name }
      </Box>
      { skill.isMain && (
        <Tooltip title="메인 스킬">
          <StarRoundedIcon aria-label="메인 스킬" sx={{ ml: -0.5, fontSize: 18, color: 'var(--signal)' }} />
        </Tooltip>
      ) }
    </Box>
  );
}

export default SkillChip;
