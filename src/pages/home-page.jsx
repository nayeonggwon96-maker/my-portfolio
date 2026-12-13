import { Stack } from '@mui/material';
import HeroSection from '../components/landing/hero/hero-section';
import StatementSection from '../components/landing/statement/statement-section';
import AboutSection from '../components/landing/about/about-section';
import SkillSection from '../components/landing/skills/skill-section';
import SelectedWorks from '../components/landing/projects/selected-works';
import PaintOverSection from '../components/landing/paint/paint-over-section';
import ContactSection from '../components/landing/contact/contact-section';

/**
 * HomePage 컴포넌트
 * (01) Hero · (문장 · 사물 · 페인트 롤러 장면) · (02) About · (03) Skills · (04) Selected works · (붓질 장면) · (05) Contact 를 세로로 나열합니다.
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
      {/* Hero 다음: 문장 위로 작업 도구가 지나가고, 페인트 롤러가 화면을 칠하는 장면 */}
      <StatementSection />
      <AboutSection />
      <SkillSection />
      <SelectedWorks />
      {/* Contact 바로 위: 스크롤하면 붓질이 문구를 덮어 지우는 장면 */}
      <PaintOverSection />
      <ContactSection />
    </Stack>
  );
}

export default HomePage;
