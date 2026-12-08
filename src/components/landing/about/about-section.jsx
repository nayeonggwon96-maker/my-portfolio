import { Box, Typography } from '@mui/material';
import { PROFILE, VALUES } from '../hero/profile-data';
import { SKILLS } from '../skills/skill-data';
import { useProjects } from '../../../hooks/use-projects';
import { aboutMeData } from '../../about/about-me-data';
import AboutSplitIntro from './about-split-intro';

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
 * ADCAPSULE 처럼 '갈라지는 ABOUT ME + 유리 카드 4장 → 큰 문장 → 핵심 가치 3개 → 타임라인' 순서로 보여줍니다.
 * 숫자와 타임라인은 Supabase 의 실제 프로젝트 데이터로 계산하고,
 * 큰 문장 아래에는 about-me-data.js 에서 showInHome 이 true 인 섹션만 보여줍니다.
 * 관심사 · 성장 목표는 profile-data.js 에 내용을 채웠을 때만 나타납니다.
 *
 * Props: 없음
 *
 * Example usage:
 * <AboutSection />
 */
function AboutSection() {
  const { projects } = useProjects();
  const homeSections = aboutMeData.sections.filter((section) => section.showInHome);
  const shippedCount = projects.length;
  const periods = projects.map((project) => project.period).filter(Boolean).sort();
  const firstShipped = periods[0];

  // 타임라인: 프로젝트 배포 시점을 오래된 순서로
  const timeline = [...projects]
    .filter((project) => project.period)
    .sort((a, b) => a.period.localeCompare(b.period))
    .map((project) => ({ id: project.id, date: project.period, text: `${project.title} 배포` }));

  // 시작 화면(AboutSplitIntro)의 유리 카드 4장
  const cards = [
    { id: 'shipped', title: 'Shipped', value: pad2(shippedCount), unit: 'Services', text: '직접 디자인하고 배포한 서비스 수' },
    { id: 'skills', title: 'Main skills', value: pad2(SKILLS.length), unit: 'Skills', text: '실제 프로젝트에 쓰는 주력 기술' },
    { id: 'since', title: 'First ship', value: firstShipped ?? '—', unit: 'Since', text: '처음으로 서비스를 배포한 달' },
    { id: 'values', title: 'Core values', value: pad2(VALUES.length), unit: 'Values', text: VALUES.map((value) => value.title).join(' · ') },
  ];

  return (
    <Box component="section" id="about" aria-labelledby="about-title">
      {/* 'ABOUT' · 'ME' 가 위아래로 갈라지며 카드가 펼쳐지는 시작 화면 */}
      <AboutSplitIntro cards={ cards } titleId="about-title" />

      {/* 큰 문장 + Home 에도 보여주기로 한 About Me 섹션 */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '3fr 9fr' }, gap: { xs: 2, md: 4 }, mb: { xs: 8, md: 12 } }}>
        <Typography sx={ monoSx }>Statement</Typography>
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: { xs: '1.6rem', md: '2.3rem' }, lineHeight: 1.3, letterSpacing: '-0.03em' }}>
            { PROFILE.statement }
          </Typography>
          {/* About Me 중 Home 에도 보여주기로 한 섹션 (showInHome: true) */}
          { homeSections.length > 0 && (
            <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', mt: { xs: 4, md: 6 }, display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: { xs: 2, md: 3 } }}>
              { homeSections.map((section, index) => (
                <Box
                  component="li"
                  key={ section.id }
                  sx={{
                    p: { xs: 3, md: 4 },
                    bgcolor: 'var(--paper-deep)',
                    borderTop: '3px solid var(--ink)',
                    transition: 'border-color 200ms ease',
                    '&:hover': { borderColor: 'var(--signal)' },
                  }}
                >
                  <Typography sx={ monoSx }>{ `(${pad2(index + 1)})` }</Typography>
                  <Typography component="h3" sx={{ m: 0, mt: 1, fontWeight: 800, fontSize: { xs: '1.4rem', md: '1.6rem' }, lineHeight: 1.25, letterSpacing: '-0.03em', color: 'var(--ink)' }}>
                    { section.title }
                  </Typography>
                  <Typography sx={{ mt: 2, fontSize: { xs: '1.05rem', md: '1.15rem' }, lineHeight: 1.8, color: 'var(--ink)' }}>
                    { section.content }
                  </Typography>
                </Box>
              )) }
            </Box>
          ) }
        </Box>
      </Box>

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
              '&:hover .value-title': { transform: 'translateX(6px)' },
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
