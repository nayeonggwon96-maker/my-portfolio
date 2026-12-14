import { Box, Stack, Typography } from '@mui/material';
import SectionHeader from '../components/ui/section-header';
import StoryWalk from '../components/about/story-walk';
import AboutMeTabs from '../components/about/about-me-tabs';
import AboutSkillsSection from '../components/about/about-skills-section';
import AdminBar from '../components/about/admin-bar';
import { usePortfolio } from '../hooks/use-portfolio';
import { NOW } from '../components/landing/hero/profile-data';

/**
 * AboutPage 컴포넌트
 * About Me 탭 페이지입니다.
 * - 위: 관리자 영역 (로그인 · 저장 상태)
 * - 산책 지도: 스크롤하면 나영 캐릭터가 길을 따라 걷고, 이야기 01 · 02 · 03 → 지금, 여기 카드가 차례로 켜짐
 * - 관리자만: 이야기 수정 탭 (내용 수정 · 'Home 에 표시' 스위치)
 * - 스킬 카드 그리드 (정렬 · 관리자만: 숙련도 수정 · 스킬 추가)
 * 데이터는 PortfolioContext(Supabase)에서 가져옵니다. 관리자가 고치면 Home 탭과 모든 방문자에게 반영됩니다.
 *
 * Props: 없음
 *
 * Example usage:
 * <AboutPage />
 */
function AboutPage() {
  const { aboutMeData, isAdmin, updateSection } = usePortfolio();

  return (
    <Stack spacing={{ xs: 12, md: 20 }} sx={{ pt: { xs: 2, md: 4 } }}>
      <Box component="section" aria-labelledby="about-me-title">
        <SectionHeader index="02" label="About me" id="about-me-title" titleComponent="h1" title="ABOUT ME" />
        <Box sx={{ mb: { xs: 3, md: 4 } }}>
          <AdminBar />
        </Box>
        <Stack spacing={{ xs: 6, md: 8 }}>
          <StoryWalk basicInfo={ aboutMeData.basicInfo } sections={ aboutMeData.sections } status={ NOW.status } />
          {/* 관리자만: 이야기 내용 수정 · 'Home 에 표시' 스위치 */}
          { isAdmin && (
            <Box>
              <Typography sx={{ mb: 1, fontFamily: 'var(--font-mono)', fontSize: '0.75rem', letterSpacing: '0.08em', color: 'var(--signal)' }}>
                관리자 · 이야기 수정
              </Typography>
              <AboutMeTabs sections={ aboutMeData.sections } onUpdate={ updateSection } />
            </Box>
          ) }
        </Stack>
      </Box>
      <AboutSkillsSection index="03" />
    </Stack>
  );
}

export default AboutPage;
