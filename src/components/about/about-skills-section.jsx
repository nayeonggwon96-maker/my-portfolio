import { useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import SectionHeader from '../ui/section-header';
import SkillChip from './skill-chip';
import SkillCard from './skill-card';
import AddSkillDialog from './add-skill-dialog';
import { sortByLevel } from './skills-data';
import { usePortfolio } from '../../hooks/use-portfolio';

/** 디자인 묶음에 들어가는 카테고리 (나머지는 모두 개발 묶음) */
const DESIGN_CATEGORY = 'Design';

/** 스킬 묶음 (위에서부터 차례로 보여줍니다) */
const GROUPS = [
  { id: 'design', label: 'Design', ko: '그리는 도구', test: (skill) => skill.category === DESIGN_CATEGORY },
  { id: 'develop', label: 'Develop', ko: '만드는 도구', test: (skill) => skill.category !== DESIGN_CATEGORY },
];

const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.75rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--graphite)',
};

/** 관리자 버튼 공통 스타일 */
const adminButtonSx = { borderColor: 'var(--ink)', color: 'var(--ink)', fontWeight: 700, boxShadow: 'none', '&:hover': { borderColor: 'var(--ink)', bgcolor: 'var(--paper-deep)', boxShadow: 'none' } };

/**
 * AboutSkillsSection 컴포넌트
 * About Me 페이지의 스킬 섹션입니다. 숫자 없이 간단하게 보여줍니다.
 * - Design(그리는 도구) · Develop(만드는 도구) 두 줄로 나누고, 각 줄에 '로고 + 이름' 알약을 늘어놓습니다.
 * - 줄 안에서는 숙련도가 높은 순으로 놓이고, 메인 스킬에는 ★ 가 붙습니다.
 * - 관리자로 로그인하면 '숙련도 수정' · '스킬 추가' 버튼이 보입니다. '숙련도 수정'을 누르면 슬라이더 카드로 바뀝니다.
 * 스킬 목록은 PortfolioContext(Supabase)에서 가져오며, 바꾼 내용은 Home 과 모든 방문자에게 반영됩니다.
 *
 * Props:
 * @param {string} index - 섹션 번호 [Optional, 기본값: '03']
 *
 * Example usage:
 * <AboutSkillsSection />
 */
function AboutSkillsSection({ index = '03' }) {
  const { aboutMeData: { skills }, isAdmin, addSkill, updateSkill } = usePortfolio();
  const [isEditing, setIsEditing] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const isEditMode = isAdmin && isEditing;

  const sortedSkills = sortByLevel(skills);
  const groups = GROUPS
    .map((group) => ({ ...group, items: sortedSkills.filter(group.test) }))
    .filter((group) => group.items.length > 0);

  return (
    <Box component="section" id="about-skills" aria-labelledby="about-skills-title">
      <SectionHeader index={ index } label="Skills" id="about-skills-title" title="SKILLS" />

      {/* 안내 · 관리자 버튼 */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: { xs: 3, md: 4 } }}>
        <Typography sx={{ ...monoSx, display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
          <StarRoundedIcon aria-hidden sx={{ fontSize: 15, color: 'var(--signal)' }} />
          메인 스킬
        </Typography>

        { isAdmin && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              onClick={ () => setIsEditing((current) => !current) }
              startIcon={ <TuneRoundedIcon /> }
              variant={ isEditing ? 'contained' : 'outlined' }
              aria-pressed={ isEditing }
              sx={{ ...adminButtonSx, ...(isEditing && { bgcolor: 'var(--ink)', color: 'var(--paper)', '&:hover': { bgcolor: 'var(--ink)', boxShadow: 'none' } }) }}
            >
              { isEditing ? '수정 완료' : '숙련도 수정' }
            </Button>
            <Button onClick={ () => setIsDialogOpen(true) } startIcon={ <AddRoundedIcon /> } variant="outlined" sx={ adminButtonSx }>
              스킬 추가
            </Button>
          </Box>
        ) }
      </Box>

      { isEditMode ? (
        /* 관리자 숙련도 수정: 슬라이더가 달린 카드 */
        <Box
          component="ul"
          sx={{ m: 0, p: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: { xs: 1.5, md: 2 } }}
        >
          { skills.map((skill) => (
            <SkillCard key={ skill.id } skill={ skill } isEditing onUpdate={ updateSkill } />
          )) }
        </Box>
      ) : (
        /* 방문자: 두 줄의 간단한 알약 */
        <Box sx={{ borderTop: '1px solid var(--ink)' }}>
          { groups.map((group) => (
            <Box
              key={ group.id }
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '3fr 9fr' },
                gap: { xs: 2, md: 4 },
                py: { xs: 3, md: 4 },
                borderBottom: '1px solid var(--line)',
              }}
            >
              <Box>
                <Typography component="h3" sx={{ m: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: { xs: '1.4rem', md: '1.7rem' }, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                  { group.label }
                </Typography>
                <Typography sx={{ ...monoSx, mt: 0.75 }}>{ group.ko }</Typography>
              </Box>
              <Box component="ul" aria-label={ `${group.label} 스킬` } sx={{ m: 0, p: 0, listStyle: 'none', display: 'flex', flexWrap: 'wrap', alignContent: 'flex-start', gap: { xs: 1, md: 1.5 } }}>
                { group.items.map((skill) => <SkillChip key={ skill.id } skill={ skill } />) }
              </Box>
            </Box>
          )) }
        </Box>
      ) }

      <AddSkillDialog
        isOpen={ isDialogOpen }
        onClose={ () => setIsDialogOpen(false) }
        onAdd={ addSkill }
        existingNames={ skills.map((skill) => skill.name) }
      />
    </Box>
  );
}

export default AboutSkillsSection;
