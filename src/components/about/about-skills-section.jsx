import { useState } from 'react';
import { Box, Button, ToggleButton, ToggleButtonGroup } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import SectionHeader from '../ui/section-header';
import SkillCard from './skill-card';
import AddSkillDialog from './add-skill-dialog';
import { SKILL_CATEGORIES, sortByLevel } from './skills-data';
import { usePortfolio } from '../../hooks/use-portfolio';

/**
 * AboutSkillsSection 컴포넌트
 * About Me 페이지의 스킬 섹션입니다.
 * - 위: 카테고리 색 안내 · 정렬(기본순 / 숙련도순) · '스킬 추가' 버튼
 * - 아래: 스킬 카드 그리드 (모바일 1열 · 태블릿 2열 · 데스크탑 3열)
 * 스킬 목록은 PortfolioContext(Supabase)에서 가져옵니다. 관리자로 로그인하면 '숙련도 수정' · '스킬 추가' 버튼이 보이고,
 * 바꾼 내용은 Home 탭의 상위 4개와 모든 방문자에게 반영됩니다.
 *
 * Props:
 * @param {string} index - 섹션 번호 [Optional, 기본값: '03']
 *
 * Example usage:
 * <AboutSkillsSection />
 */
function AboutSkillsSection({ index = '03' }) {
  const { aboutMeData: { skills }, isAdmin, addSkill, updateSkill } = usePortfolio();
  const [sortMode, setSortMode] = useState('default');
  const [isEditing, setIsEditing] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const visibleSkills = sortMode === 'level' ? sortByLevel(skills) : skills;
  // 실제로 쓰고 있는 카테고리만 색 안내에 보여줍니다.
  const usedCategories = Object.keys(SKILL_CATEGORIES).filter((category) => skills.some((skill) => skill.category === category));

  return (
    <Box component="section" id="about-skills" aria-labelledby="about-skills-title">
      <SectionHeader index={ index } label="Skills" id="about-skills-title" title="SKILLS" />

      {/* 도구 줄 */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: { xs: 3, md: 4 } }}>
        <Box component="ul" aria-label="카테고리 색" sx={{ m: 0, p: 0, listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: { xs: 1.5, md: 2.5 } }}>
          { usedCategories.map((category) => (
            <Box component="li" key={ category } sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, fontFamily: 'var(--font-mono)', fontSize: '0.72rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--graphite)' }}>
              <Box component="span" aria-hidden sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: SKILL_CATEGORIES[category].color }} />
              { SKILL_CATEGORIES[category].label }
            </Box>
          )) }
          <Box component="li" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontFamily: 'var(--font-mono)', fontSize: '0.72rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--graphite)' }}>
            <StarRoundedIcon aria-hidden sx={{ fontSize: 14, color: 'var(--ink)' }} />
            메인 스킬
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={ sortMode }
            onChange={ (_, value) => value && setSortMode(value) }
            aria-label="정렬"
            sx={{
              '& .MuiToggleButton-root': { px: 1.5, color: 'var(--graphite)', borderColor: 'var(--ink)', fontWeight: 700, textTransform: 'none' },
              '& .MuiToggleButton-root.Mui-selected': { bgcolor: 'var(--ink)', color: 'var(--paper)' },
              '& .MuiToggleButton-root.Mui-selected:hover': { bgcolor: 'var(--ink)' },
            }}
          >
            <ToggleButton value="default">기본순</ToggleButton>
            <ToggleButton value="level">숙련도순</ToggleButton>
          </ToggleButtonGroup>
          { isAdmin && (
          <>
          <Button
            onClick={ () => setIsEditing((current) => !current) }
            startIcon={ <TuneRoundedIcon /> }
            variant={ isEditing ? 'contained' : 'outlined' }
            aria-pressed={ isEditing }
            sx={{
              borderColor: 'var(--ink)',
              fontWeight: 700,
              boxShadow: 'none',
              ...(isEditing
                ? { bgcolor: 'var(--ink)', color: 'var(--paper)', '&:hover': { bgcolor: 'var(--ink)', boxShadow: 'none' } }
                : { color: 'var(--ink)', '&:hover': { borderColor: 'var(--ink)', bgcolor: 'var(--paper-deep)' } }),
            }}
          >
            { isEditing ? '수정 완료' : '숙련도 수정' }
          </Button>
          <Button
            onClick={ () => setIsDialogOpen(true) }
            startIcon={ <AddRoundedIcon /> }
            variant="outlined"
            sx={{ borderColor: 'var(--ink)', color: 'var(--ink)', fontWeight: 700, '&:hover': { borderColor: 'var(--ink)', bgcolor: 'var(--paper-deep)' } }}
          >
            스킬 추가
          </Button>
          </>
          ) }
        </Box>
      </Box>

      {/* 스킬 카드 그리드 */}
      <Box
        component="ul"
        sx={{
          m: 0,
          p: 0,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
          gap: { xs: 1.5, md: 2 },
        }}
      >
        { visibleSkills.map((skill, order) => (
          <SkillCard key={ skill.id } skill={ skill } delay={ (order % 3) * 80 } isEditing={ isAdmin && isEditing } onUpdate={ updateSkill } />
        )) }
      </Box>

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
