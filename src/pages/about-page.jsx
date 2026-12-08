import { Stack } from '@mui/material';
import AboutSection from '../components/landing/about/about-section';
import SkillSection from '../components/landing/skills/skill-section';

/**
 * AboutPage 컴포넌트
 * 자기소개(About)와 스킬 영수증(Skills)을 한 페이지에서 보여줍니다.
 *
 * Props: 없음
 *
 * Example usage:
 * <AboutPage />
 */
function AboutPage() {
  return (
    <Stack spacing={{ xs: 12, md: 20 }} sx={{ pt: { xs: 2, md: 4 } }}>
      <AboutSection titleComponent="h1" />
      <SkillSection />
    </Stack>
  );
}

export default AboutPage;
