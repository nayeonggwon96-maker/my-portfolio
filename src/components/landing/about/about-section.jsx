import { Box, Typography } from '@mui/material';
import SectionHeader from '../../ui/section-header';
import { PROFILE, VALUES } from '../hero/profile-data';
import { SKILLS } from '../skills/skill-data';
import { useProjects } from '../../../hooks/use-projects';
import { aboutMeData } from '../../about/about-me-data';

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
 * ADCAPSULE 처럼 '큰 숫자 헤드라인 → 큰 문장 → 숫자 요약 → 핵심 가치 3개 → 타임라인' 순서로 보여줍니다.
 * 숫자와 타임라인은 Supabase 의 실제 프로젝트 데이터로 계산하고,
 * 큰 문장 아래에는 about-me-data.js 에서 showInHome 이 true 인 섹션만 보여줍니다.
 * 관심사 · 성장 목표는 profile-data.js 에 내용을 채웠을 때만 나타납니다.
 *
 * Props:
 * @param {string} titleComponent - 큰 제목 태그 (About 페이지에서는 'h1') [Optional, 기본값: 'h2']
 *
 * Example usage:
 * <AboutSection />
 */
function AboutSection({ titleComponent = 'h2' }) {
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

  const stats = [
    { id: 'shipped', label: '배포한 서비스', value: pad2(shippedCount) },
    { id: 'skills', label: '주력 기술', value: pad2(SKILLS.length) },
    { id: 'since', label: '첫 배포', value: firstShipped ?? '—' },
  ];

  return (
    <Box component="section" id="about" aria-labelledby="about-title">
      <SectionHeader
        index="02"
        label="About"
        id="about-title"
        titleComponent={ titleComponent }
        title={ (
          <>
            { `${pad2(shippedCount)} SERVICES ` }
            <Box component="span" sx={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400, letterSpacing: '-0.01em' }}>
              shipped,
            </Box>
            <br />
            01 MINDSET
            <Box component="span" sx={{ color: 'var(--signal)' }}>.</Box>
          </>
        ) }
      />

      {/* 큰 문장 + 숫자 요약 */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '7fr 5fr' }, gap: { xs: 4, md: 8 }, mb: { xs: 8, md: 12 } }}>
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: { xs: '1.6rem', md: '2.3rem' }, lineHeight: 1.3, letterSpacing: '-0.03em' }}>
            { PROFILE.statement }
          </Typography>
          {/* About Me 중 Home 에도 보여주기로 한 섹션 (showInHome: true) */}
          { homeSections.length > 0 && (
            <Box sx={{ mt: { xs: 4, md: 5 }, display: 'grid', gap: 3 }}>
              { homeSections.map((section) => (
                <Box key={ section.id }>
                  <Typography component="h3" sx={{ ...monoSx, m: 0 }}>{ section.title }</Typography>
                  <Typography sx={{ mt: 1, fontSize: '1.05rem', lineHeight: 1.8, color: 'var(--ink)' }}>
                    { section.content }
                  </Typography>
                </Box>
              )) }
            </Box>
          ) }
        </Box>

        <Box component="dl" sx={{ m: 0, borderTop: '1px solid var(--ink)' }}>
          { stats.map((stat) => (
            <Box
              key={ stat.id }
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', py: 2, borderBottom: '1px solid var(--line)' }}
            >
              <Box component="dt" sx={ monoSx }>{ stat.label }</Box>
              <Box component="dd" sx={{ m: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: { xs: '1.8rem', md: '2.4rem' }, lineHeight: 1 }}>
                { stat.value }
              </Box>
            </Box>
          )) }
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
