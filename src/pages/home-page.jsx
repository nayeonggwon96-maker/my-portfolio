import { Stack } from '@mui/material';
import HeroSection from '../components/landing/hero/hero-section';
import AboutSection from '../components/landing/about/about-section';
import RisingObjectsSection from '../components/landing/objects/rising-objects-section';
import SkillSection from '../components/landing/skills/skill-section';
import SelectedWorks from '../components/landing/projects/selected-works';
import PaintOverSection from '../components/landing/paint/paint-over-section';
import ContactSection from '../components/landing/contact/contact-section';

/**
 * HomePage 컴포넌트
 * (01) Hero · (02) About · (사물이 떠오르는 장면) · (03) Skills · (04) Selected works · (붓질 장면) · (05) Contact 를 세로로 나열합니다.
 * 섹션 사이 간격은 기획서 기준 PC 160px / 모바일 96px 입니다.
 *
 * Props: 없음
 *
 * Example usage:
 * <HomePage />
 */
function HomePage() {
  return (
    <Stack spacing={{ xs: 12, md: 20 }}>
      <HeroSection />
      <AboutSection />
      {/* About 과 Skills 사이: 스크롤하면 나를 보여주는 사물이 떠오르는 장면 */}
      <RisingObjectsSection />
      <SkillSection />
      <SelectedWorks />
      {/* Contact 바로 위: 스크롤하면 붓질이 문구를 덮어 지우는 장면 */}
      <PaintOverSection />
      <ContactSection />
    </Stack>
  );
}

export default HomePage;
