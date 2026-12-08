import { memo } from 'react';
import { Box } from '@mui/material';
import SkillIcon from './skill-icon';

/**
 * TopSkillList 컴포넌트
 * 스킬 몇 개를 '로고 + 이름 + 숙련도'로 짧게 나열합니다. (Home 의 About · Skills 섹션에서 사용)
 * memo 로 감싸서, 스킬 배열이 바뀔 때만 다시 그려집니다.
 *
 * Props:
 * @param {Array<object>} skills - { id, icon, name, level } 목록 [Required]
 * @param {boolean} isInverse - 어두운 배경 위에 놓일 때 true [Optional, 기본값: false]
 * @param {string} ariaLabel - 목록 이름 (스크린리더용) [Optional, 기본값: '주요 스킬']
 * @param {number} maxColumns - 넓은 화면에서의 열 수 (좁은 칸에 놓일 때는 2) [Optional, 기본값: 4]
 *
 * Example usage:
 * <TopSkillList skills={ homeData.skills } />
 */
function TopSkillList({ skills, isInverse = false, ariaLabel = '주요 스킬', maxColumns = 4 }) {
  const lineColor = isInverse ? 'rgba(244, 242, 238, 0.25)' : 'var(--line)';
  const subColor = isInverse ? 'rgba(244, 242, 238, 0.7)' : 'var(--graphite)';

  return (
    <Box
      component="ul"
      aria-label={ ariaLabel }
      sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: `repeat(${maxColumns}, minmax(0, 1fr))` }, gap: { xs: 1, md: 1.5 } }}
    >
      { skills.map((skill) => (
        <Box
          component="li"
          key={ skill.id }
          sx={{ display: 'flex', alignItems: 'center', gap: 1.25, p: 1.25, border: `1px solid ${lineColor}`, borderRadius: '4px', minWidth: 0 }}
        >
          <SkillIcon icon={ skill.icon } size={ 36 } />
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ fontWeight: 800, fontSize: '0.95rem', lineHeight: 1.2, letterSpacing: '-0.02em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              { skill.name }
            </Box>
            <Box sx={{ mt: 0.25, fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: subColor, fontVariantNumeric: 'tabular-nums' }}>
              { `${skill.level}%` }
            </Box>
          </Box>
        </Box>
      )) }
    </Box>
  );
}

export default memo(TopSkillList);
