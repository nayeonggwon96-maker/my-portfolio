import { memo } from 'react';
import { Avatar, Box, Typography } from '@mui/material';
import { useHomeData } from '../../../hooks/use-portfolio';
import { getPublicAsset } from '../../about/about-me-data';

/** 작은 모노 레이블 글자 스타일 */
const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.75rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--graphite)',
};

/** 이름 옆 상태 점 (부드럽게 퍼지는 분홍 점) */
const statusDotSx = {
  width: 8,
  height: 8,
  borderRadius: '50%',
  bgcolor: 'var(--signal)',
  flexShrink: 0,
  animation: 'profile-pulse 2s ease-out infinite',
  '@keyframes profile-pulse': {
    '0%': { boxShadow: '0 0 0 0 rgba(255, 95, 162, 0.5)' },
    '70%, 100%': { boxShadow: '0 0 0 8px rgba(255, 95, 162, 0)' },
  },
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
};

/**
 * HomeAboutMe 컴포넌트
 * Home About 섹션의 프로필입니다. (상자 없이 글로만 보여주는 에디토리얼 형태)
 * - 왼쪽: 작은 사진 + 이름 · 상태 → 나를 소개하는 큰 한 문장 → 역할 · 경력 · 학력 알약
 * - 오른쪽: 번호가 붙은 Now 3줄 — 요즘 하고 있는 일 · 배우는 것 · 찾는 자리
 * 이름 · 사진 · 기본 정보는 useHomeData() (PortfolioContext) 에서 받아서 About 탭에서 고치면 바로 바뀝니다.
 * (개발 스토리 · 철학은 위쪽 키워드 격자, 스킬은 아래 Skills 섹션에서 보여줍니다)
 *
 * Props:
 * @param {object} now - { status, headline: { lines, em }, items: [{ id, label, text }] } [Required]
 * @param {string} nameEn - 영문 이름 [Optional]
 *
 * Example usage:
 * <HomeAboutMe now={ NOW } nameEn="Nayeong Kwon" />
 */
function HomeAboutMe({ now, nameEn = '' }) {
  const { basicInfo } = useHomeData();
  const facts = [basicInfo.major, basicInfo.experience, basicInfo.education].filter(Boolean);

  return (
    <Box
      sx={{
        mt: { xs: 10, md: 16 },
        mb: { xs: 10, md: 14 },
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1fr)' },
        gap: { xs: 6, md: 9 },
        alignItems: 'start',
      }}
    >
      {/* 왼쪽: 누구인지 */}
      <Box component="aside" aria-label="기본 정보">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 2, md: 2.5 } }}>
          <Avatar
            src={ getPublicAsset(basicInfo.photo) }
            alt={ `${basicInfo.name} 프로필 캐릭터` }
            sx={{ width: { xs: 60, md: 72 }, height: { xs: 60, md: 72 }, border: '1px solid var(--ink)', bgcolor: 'var(--paper-deep)' }}
          />
          <Box>
            <Typography component="p" sx={{ fontWeight: 800, fontSize: { xs: '1.1rem', md: '1.2rem' }, letterSpacing: '-0.02em' }}>
              { basicInfo.name }
              { nameEn && (
                <Box component="span" sx={{ ml: 1, fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400, color: 'var(--graphite)' }}>
                  { nameEn }
                </Box>
              ) }
            </Typography>
            { now.status && (
              <Box sx={{ ...monoSx, mt: 0.75, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box component="span" aria-hidden sx={ statusDotSx } />
                { now.status }
              </Box>
            ) }
          </Box>
        </Box>

        { now.headline && (
          <Typography
            component="p"
            sx={{
              mt: { xs: 3, md: 4 },
              fontWeight: 800,
              fontSize: { xs: 'clamp(1.9rem, 8.4vw, 2.6rem)', md: 'clamp(2.4rem, 3.6vw, 4.4rem)' },
              lineHeight: 1.15,
              letterSpacing: '-0.035em',
            }}
          >
            { now.headline.lines.map((line) => (
              <Box key={ line } component="span" sx={{ display: 'block' }}>{ line }</Box>
            )) }
            {/* 기울임 영문 글꼴에는 한글이 없어서, 같은 글꼴을 얇은 회색으로 써서 굵은 두 줄과 대비를 줍니다 */}
            <Box component="span" sx={{ display: 'block', fontWeight: 300, letterSpacing: '-0.04em', color: 'var(--graphite)' }}>
              { now.headline.em }
            </Box>
          </Typography>
        ) }

        <Box component="ul" aria-label="역할 · 경력 · 학력" sx={{ m: 0, mt: { xs: 2.5, md: 3 }, p: 0, listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          { facts.map((fact) => (
            <Box key={ fact } component="li" sx={{ px: 1.5, py: 0.75, border: '1px solid var(--line)', borderRadius: 999, fontSize: '0.88rem' }}>
              { fact }
            </Box>
          )) }
        </Box>
      </Box>

      {/* 오른쪽: Now — 요즘 나의 상태 */}
      <Box component="section" aria-label="요즘 나의 상태">
        <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', borderTop: '1px solid var(--ink)' }}>
          { now.items.map((item, index) => (
            <Box
              key={ item.id }
              component="li"
              sx={{
                display: 'grid',
                gridTemplateColumns: '44px minmax(0, 1fr)',
                gap: 1,
                py: { xs: 2.5, md: 3 },
                borderBottom: '1px solid var(--line)',
                transition: 'border-color 200ms ease',
                '&:hover': { borderColor: 'var(--signal)' },
              }}
            >
              <Box component="span" aria-hidden sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--signal)', pt: 0.4 }}>
                { String(index + 1).padStart(2, '0') }
              </Box>
              <Box>
                <Box sx={ monoSx }>{ item.label }</Box>
                <Typography sx={{ mt: 0.75, fontSize: { xs: '1rem', md: '1.08rem' }, lineHeight: 1.65 }}>{ item.text }</Typography>
              </Box>
            </Box>
          )) }
        </Box>
      </Box>
    </Box>
  );
}

export default memo(HomeAboutMe);
