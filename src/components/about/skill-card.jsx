import { memo, useEffect, useRef, useState } from 'react';
import { Box, Slider, Tooltip, Typography } from '@mui/material';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import SkillIcon from './skill-icon';
import { SKILL_CATEGORIES } from './skills-data';

/**
 * SkillCard 컴포넌트
 * 아이콘 + 기술명 + 숙련도 퍼센트 바를 보여주는 카드입니다.
 * 카드가 화면에 들어오면 퍼센트 바가 0% 에서 숙련도까지 차오릅니다. ('동작 줄이기' 설정이면 바로 채워짐)
 * 메인 스킬(isMain)에는 별 표시가 붙습니다.
 * isEditing 이면 카드 아래에 슬라이더가 나타나 숙련도를 바로 바꿀 수 있습니다.
 * memo 로 감싸서, 다른 카드의 숙련도를 바꿀 때는 이 카드가 다시 그려지지 않습니다.
 *
 * Props:
 * @param {object} skill - { id, icon, name, level, category, isMain } [Required]
 * @param {number} delay - 차오르기 시작을 늦출 시간(ms), 카드마다 조금씩 어긋나게 [Optional, 기본값: 0]
 * @param {boolean} isEditing - 숙련도 슬라이더 표시 [Optional, 기본값: false]
 * @param {(id: number, patch: object) => void} onUpdate - 숙련도 변경 [Optional]
 *
 * Example usage:
 * <SkillCard skill={ skillsData[0] } delay={ 60 } isEditing onUpdate={ updateSkill } />
 */
function SkillCard({ skill, delay = 0, isEditing = false, onUpdate }) {
  const cardRef = useRef(null);
  const [isFilled, setIsFilled] = useState(false);
  const category = SKILL_CATEGORIES[skill.category] ?? { label: skill.category, color: 'var(--ink)' };

  // 화면에 처음 들어올 때 한 번만 차오릅니다.
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsFilled(true);
        observer.disconnect();
      }
    }, { threshold: 0.3 });
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <Box
      ref={ cardRef }
      component="li"
      sx={{
        listStyle: 'none',
        p: { xs: 2.5, md: 3 },
        border: '1px solid var(--line)',
        borderRadius: '4px',
        bgcolor: 'var(--paper)',
        transition: 'border-color 200ms ease, transform 200ms ease',
        '&:hover': { borderColor: category.color, transform: 'translateY(-2px)' },
        '@media (prefers-reduced-motion: reduce)': { transition: 'none', '&:hover': { transform: 'none' } },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75 }}>
        <SkillIcon icon={ skill.icon } />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Typography component="h3" sx={{ m: 0, fontWeight: 800, fontSize: '1.1rem', lineHeight: 1.2, letterSpacing: '-0.02em' }}>
              { skill.name }
            </Typography>
            { skill.isMain && (
              <Tooltip title="메인 스킬">
                <StarRoundedIcon aria-label="메인 스킬" sx={{ fontSize: 18, color: 'var(--ink)' }} />
              </Tooltip>
            ) }
          </Box>
          <Typography sx={{ mt: 0.25, fontFamily: 'var(--font-mono)', fontSize: '0.7rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: category.color }}>
            { category.label }
          </Typography>
        </Box>
        <Typography sx={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.4rem', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
          { skill.level }
          <Box component="span" sx={{ fontSize: '0.7em', color: 'var(--graphite)' }}>%</Box>
        </Typography>
      </Box>

      {/* 숙련도 퍼센트 바 */}
      <Box
        role="progressbar"
        aria-label={ `${skill.name} 숙련도` }
        aria-valuenow={ skill.level }
        aria-valuemin={ 0 }
        aria-valuemax={ 100 }
        sx={{ position: 'relative', mt: 2.5, height: 6, borderRadius: 999, bgcolor: 'var(--paper-deep)', overflow: 'hidden' }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            borderRadius: 999,
            bgcolor: category.color,
            transformOrigin: 'left',
            transform: `scaleX(${isFilled ? skill.level / 100 : 0})`,
            // 슬라이더로 바꿀 때는 손을 바로 따라오도록 짧게
            transition: isEditing ? 'transform 150ms ease' : `transform 1100ms cubic-bezier(0.22, 0.8, 0.24, 1) ${delay}ms`,
            '@media (prefers-reduced-motion: reduce)': { transition: 'none', transform: `scaleX(${skill.level / 100})` },
          }}
        />
      </Box>

      { isEditing && onUpdate && (
        <Slider
          value={ skill.level }
          onChange={ (_, value) => onUpdate(skill.id, { level: value }) }
          min={ 0 }
          max={ 100 }
          step={ 5 }
          size="small"
          aria-label={ `${skill.name} 숙련도 수정` }
          valueLabelDisplay="auto"
          sx={{ mt: 1.5, color: category.color, '& .MuiSlider-valueLabel': { bgcolor: 'var(--ink)', color: 'var(--paper)' } }}
        />
      ) }
    </Box>
  );
}

export default memo(SkillCard);
