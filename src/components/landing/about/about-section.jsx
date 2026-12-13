import { Box, Typography } from '@mui/material';
import { ABOUT_INTRO, NOW, PROFILE, VALUES } from '../hero/profile-data';
import { useHomeData } from '../../../hooks/use-portfolio';
import { useProjects } from '../../../hooks/use-projects';
import AboutIntro from './about-intro';
import { SKILLS } from '../skills/skill-data';
import HomeAboutMe from './home-about-me';
import { STRETCH_RATIO, stretchUpSx } from '../../../utils/stretch-text';

/** 작은 모노 레이블 글자 스타일 */
const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.75rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--graphite)',
};

/**
 * '1' → '01' 처럼 두 자리로 바꿉니다.
 * @param {number} value
 * @returns {string}
 */
function pad2(value) {
  return String(value).padStart(2, '0');
}

/**
 * AboutSection 컴포넌트
 * ANDLAB 처럼 '키워드 격자 → 갈라지는 문장 → 굴러가는 숫자' 로 시작해 'About Me 요약 → 핵심 가치 3개 → 타임라인' 순서로 보여줍니다.
 * 숫자와 타임라인은 Supabase 의 실제 프로젝트 데이터로 계산하고,
 * About Me 요약(HomeAboutMe)은 PortfolioContext 의 Home 데이터라서 About 탭에서 고치면 바로 바뀝니다.
 * 관심사 · 성장 목표는 profile-data.js 에 내용을 채웠을 때만 나타납니다.
 *
 * Props: 없음
 *
 * Example usage:
 * <AboutSection />
 */
function AboutSection() {
  const { projects } = useProjects();
  const { content: homeSections } = useHomeData();

  // 타임라인: 프로젝트 배포 시점을 오래된 순서로
  const timeline = [...projects]
    .filter((project) => project.period)
    .sort((a, b) => a.period.localeCompare(b.period))
    .map((project) => ({ id: project.id, date: project.period, text: `${project.title} 배포` }));

  // 시작 화면(AboutIntro)의 스토리 · 철학: About 탭에서 관리자가 고친 내용을 그대로 보여줍니다.
  const sectionText = (id) => homeSections.find((item) => item.id === id)?.content ?? '';

  // 굴러가는 숫자 4개 — 프로젝트 수는 Supabase 실제 데이터로 셉니다.
  const stats = [
    { id: 'projects', label: 'Projects', value: pad2(projects.length), text: '기획부터 배포까지 직접 끝낸 서비스' },
    { id: 'skills', label: 'Skills', value: pad2(SKILLS.length), text: SKILLS.map((skill) => skill.name).join(' · ') },
    { id: 'since', label: 'Since', value: ABOUT_INTRO.since, text: '웹 디자인을 시작한 해' },
    { id: 'values', label: 'Values', value: pad2(VALUES.length), text: VALUES.map((value) => value.title).join(' · ') },
  ];

  // 흐르는 띠: 주력 기술 + 프로젝트에 쓴 기술 (중복 없이)
  const tools = [...new Set([...SKILLS.map((skill) => skill.name), ...projects.flatMap((project) => project.tech_stack ?? [])])];

  return (
    <Box component="section" id="about" aria-labelledby="about-title">
      {/* 키워드 격자 → 갈라지는 문장 → 굴러가는 숫자 (참고: andlabdesign.com) */}
      <AboutIntro
        story={ sectionText('dev-story') }
        philosophy={ sectionText('philosophy') }
        stats={ stats }
        tools={ tools }
        titleId="about-title"
      />

      {/* 프로필 · 요즘 나의 상태(Now) · 주요 스킬 (PortfolioContext 와 연동) */}
      <HomeAboutMe now={ NOW } />

      {/* 핵심 가치 3가지 */}
      <Box
        component="ul"
        aria-label="핵심 가치"
        sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: { xs: 4, md: 4 }, m: 0, p: 0, listStyle: 'none', mb: { xs: 8, md: 12 } }}
      >
        { VALUES.map((value, index) => (
          <Box
            component="li"
            key={ value.id }
            sx={{
              pt: 2.5,
              borderTop: '1px solid var(--ink)',
              transition: 'border-color 200ms ease',
              '&:hover': { borderColor: 'var(--signal)' },
              '&:hover .value-title': { transform: `translateX(6px) scaleY(${STRETCH_RATIO})` },
            }}
          >
            <Typography sx={ monoSx }>{ `(${pad2(index + 1)}) ${value.ko}` }</Typography>
            <Typography
              component="h3"
              className="value-title"
              sx={{
                m: 0,
                mt: 1.5,
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: { xs: '2.4rem', md: '3rem' },
                lineHeight: 1,
                letterSpacing: '-0.03em',
                ...stretchUpSx(),
                transition: 'transform 300ms ease',
                '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
              }}
            >
              { value.title }
              <Box component="span" sx={{ color: 'var(--signal)' }}>.</Box>
            </Typography>
            <Typography sx={{ mt: 2, fontSize: '1rem', lineHeight: 1.7 }}>{ value.text }</Typography>
            <Typography sx={{ mt: 1, fontSize: '0.9rem', color: 'var(--graphite)' }}>{ `→ ${value.proof}` }</Typography>
          </Box>
        )) }
      </Box>

      {/* 타임라인 · 관심사 · 성장 목표 */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '3fr 9fr' }, gap: { xs: 2, md: 4 } }}>
        <Typography sx={ monoSx }>Timeline</Typography>
        <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', borderTop: '1px solid var(--line)' }}>
          { timeline.map((item) => (
            <Box
              component="li"
              key={ item.id }
              sx={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 2, py: 1.75, borderBottom: '1px solid var(--line)' }}
            >
              <Box sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--graphite)' }}>{ item.date }</Box>
              <Box sx={{ fontSize: '1rem' }}>{ item.text }</Box>
            </Box>
          )) }
          <Box component="li" sx={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 2, py: 1.75, borderBottom: '1px solid var(--line)' }}>
            <Box sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--graphite)' }}>2026.12</Box>
            <Box sx={{ fontSize: '1rem' }}>
              포트폴리오 공개
              <Box component="span" sx={{ ml: 1, color: 'var(--signal)' }}>●</Box>
            </Box>
          </Box>
        </Box>

        { PROFILE.interests.length > 0 && (
          <>
            <Typography sx={{ ...monoSx, mt: { md: 4 } }}>Interests</Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: { md: 4 } }}>
              { PROFILE.interests.map((interest) => (
                <Box key={ interest } component="span" sx={{ px: 1.5, py: 0.5, border: '1px solid var(--ink)', borderRadius: 999, fontSize: '0.9rem' }}>
                  { interest }
                </Box>
              )) }
            </Box>
          </>
        ) }

        { PROFILE.goals.length > 0 && (
          <>
            <Typography sx={{ ...monoSx, mt: { md: 4 } }}>Next</Typography>
            <Box sx={{ display: 'grid', gap: 1, mt: { md: 4 } }}>
              { PROFILE.goals.map((item) => (
                <Typography key={ item.term } sx={{ fontSize: '1rem' }}>
                  <Box component="span" sx={{ fontFamily: 'var(--font-mono)', color: 'var(--graphite)', mr: 2 }}>{ item.term }</Box>
                  { item.goal }
                </Typography>
              )) }
            </Box>
          </>
        ) }
      </Box>
    </Box>
  );
}

export default AboutSection;
