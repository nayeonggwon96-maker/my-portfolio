import { useState } from 'react';
import { Box, Stack } from '@mui/material';
import SectionHeader from '../components/ui/section-header';
import BasicInfoCard from '../components/about/basic-info-card';
import AboutMeTabs from '../components/about/about-me-tabs';
import { aboutMeData } from '../components/about/about-me-data';
import AboutSkillsSection from '../components/about/about-skills-section';

/**
 * AboutPage 컴포넌트
 * About Me 탭 페이지입니다.
 * - 위: 기본 정보 카드 (프로필 캐릭터 · 이름 · 학력 · 직무 · 경력)
 * - 가운데: 콘텐츠 섹션 탭 (나의 개발 스토리 · 개발 철학 · 개인적인 이야기)
 * - 아래: 스킬 카드 그리드 (정렬 · 스킬 추가)
 * 데이터는 about-me-data.js 의 aboutMeData 를 useState 로 들고 있습니다.
 *
 * Props: 없음
 *
 * Example usage:
 * <AboutPage />
 */
function AboutPage() {
  const [aboutMe] = useState(aboutMeData);

  return (
    <Stack spacing={{ xs: 12, md: 20 }} sx={{ pt: { xs: 2, md: 4 } }}>
      <Box component="section" aria-labelledby="about-me-title">
        <SectionHeader index="02" label="About me" id="about-me-title" titleComponent="h1" title="ABOUT ME" />
        <Stack spacing={{ xs: 5, md: 8 }}>
          <BasicInfoCard basicInfo={ aboutMe.basicInfo } />
          <AboutMeTabs sections={ aboutMe.sections } />
        </Stack>
      </Box>
      <AboutSkillsSection index="03" />
    </Stack>
  );
}

export default AboutPage;
