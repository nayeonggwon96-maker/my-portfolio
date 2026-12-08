import { Box, Stack } from '@mui/material';
import SectionHeader from '../components/ui/section-header';
import BasicInfoCard from '../components/about/basic-info-card';
import AboutMeTabs from '../components/about/about-me-tabs';
import AboutSkillsSection from '../components/about/about-skills-section';
import AdminBar from '../components/about/admin-bar';
import { usePortfolio } from '../hooks/use-portfolio';

/**
 * AboutPage 컴포넌트
 * About Me 탭 페이지입니다.
 * - 위: 관리자 영역 (로그인 · 저장 상태)
 * - 기본 정보 카드 (프로필 캐릭터 · 이름 · 학력 · 직무 · 경력)
 * - 콘텐츠 섹션 탭 (나의 개발 스토리 · 개발 철학 · 개인적인 이야기)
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
        <Stack spacing={{ xs: 5, md: 8 }}>
          <BasicInfoCard basicInfo={ aboutMeData.basicInfo } />
          {/* 관리자만 수정 버튼 · 'Home 에 표시' 스위치가 보입니다. */}
          <AboutMeTabs sections={ aboutMeData.sections } onUpdate={ isAdmin ? updateSection : undefined } />
        </Stack>
      </Box>
      <AboutSkillsSection index="03" />
    </Stack>
  );
}

export default AboutPage;
