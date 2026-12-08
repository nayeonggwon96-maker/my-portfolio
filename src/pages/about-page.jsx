import { Box, Button, Stack, Typography } from '@mui/material';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import SectionHeader from '../components/ui/section-header';
import BasicInfoCard from '../components/about/basic-info-card';
import AboutMeTabs from '../components/about/about-me-tabs';
import AboutSkillsSection from '../components/about/about-skills-section';
import { usePortfolio } from '../hooks/use-portfolio';

/**
 * AboutPage 컴포넌트
 * About Me 탭 페이지입니다.
 * - 위: 기본 정보 카드 (프로필 캐릭터 · 이름 · 학력 · 직무 · 경력)
 * - 가운데: 콘텐츠 섹션 탭 (나의 개발 스토리 · 개발 철학 · 개인적인 이야기) — '수정'으로 내용 변경
 * - 아래: 스킬 카드 그리드 (정렬 · 숙련도 수정 · 스킬 추가)
 * 데이터는 PortfolioContext 에서 가져오므로, 여기서 고친 내용이 Home 탭에 바로 반영됩니다.
 *
 * Props: 없음
 *
 * Example usage:
 * <AboutPage />
 */
function AboutPage() {
  const { aboutMeData, isEdited, updateSection, resetAboutMe } = usePortfolio();

  return (
    <Stack spacing={{ xs: 12, md: 20 }} sx={{ pt: { xs: 2, md: 4 } }}>
      <Box component="section" aria-labelledby="about-me-title">
        <SectionHeader index="02" label="About me" id="about-me-title" titleComponent="h1" title="ABOUT ME" />

        {/* 수정했을 때만: 저장 위치 안내 + 되돌리기 */}
        { isEdited && (
          <Box
            role="status"
            sx={{ mb: { xs: 3, md: 4 }, p: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, bgcolor: 'var(--paper-deep)', borderLeft: '3px solid var(--signal)' }}
          >
            <Typography sx={{ fontSize: '0.95rem' }}>
              수정한 내용이 Home 탭에 바로 반영됐어요. (이 브라우저에만 저장돼요)
            </Typography>
            <Button
              onClick={ resetAboutMe }
              startIcon={ <RestartAltRoundedIcon /> }
              size="small"
              sx={{ color: 'var(--ink)', fontWeight: 700, '&:hover': { bgcolor: 'var(--line)' } }}
            >
              처음 내용으로 되돌리기
            </Button>
          </Box>
        ) }

        <Stack spacing={{ xs: 5, md: 8 }}>
          <BasicInfoCard basicInfo={ aboutMeData.basicInfo } />
          <AboutMeTabs sections={ aboutMeData.sections } onUpdate={ updateSection } />
        </Stack>
      </Box>
      <AboutSkillsSection index="03" />
    </Stack>
  );
}

export default AboutPage;
