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

/**
 * HomeAboutMe 컴포넌트
 * Home About 섹션의 'About Me 요약'입니다. 데이터는 useHomeData() 로 PortfolioContext 에서 받습니다.
 * - 왼쪽: 프로필 사진 + 기본 정보 카드
 * - 오른쪽: Now — 요즘 하고 있는 일 · 배우는 것 · 찾는 자리 + 'Open to work' 상태
 *   (개발 스토리 · 철학은 위쪽 키워드 격자에서 보여주므로 여기서는 다루지 않습니다)
 *   (스킬은 바로 아래 Skills 섹션에서 보여줍니다)
 * About 탭에서 내용을 고치면 이 컴포넌트만 다시 그려집니다.
 *
 * Props:
 * @param {object} now - { status, items: [{ id, label, text }] } [Required]
 *
 * Example usage:
 * <HomeAboutMe now={ NOW } />
 */
function HomeAboutMe({ now }) {
  const { basicInfo } = useHomeData();

  const infoRows = [
    { id: 'education', label: 'Education', value: basicInfo.education },
    { id: 'major', label: 'Role', value: basicInfo.major },
    { id: 'experience', label: 'Experience', value: basicInfo.experience },
  ];

  return (
    <Box sx={{ mb: { xs: 8, md: 12 } }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 4fr) minmax(0, 8fr)' }, gap: { xs: 4, md: 6 }, alignItems: 'center' }}>
        {/* 왼쪽: 프로필 + 기본 정보 */}
        <Box
          component="aside"
          aria-label="기본 정보"
          sx={{ p: { xs: 3, md: 3.5 }, border: '1px solid var(--ink)', borderRadius: '4px', display: 'flex', flexDirection: { xs: 'row', md: 'column' }, alignItems: { xs: 'center', md: 'flex-start' }, gap: { xs: 2.5, md: 3 } }}
        >
          <Avatar
            src={ getPublicAsset(basicInfo.photo) }
            alt={ `${basicInfo.name} 프로필 캐릭터` }
            sx={{ width: { xs: 88, md: 120 }, height: { xs: 88, md: 120 }, border: '1px solid var(--ink)', bgcolor: 'var(--paper-deep)', flexShrink: 0 }}
          />
          <Box sx={{ minWidth: 0, width: '100%' }}>
            <Typography component="p" sx={{ fontWeight: 800, fontSize: { xs: '1.6rem', md: '2rem' }, lineHeight: 1.1, letterSpacing: '-0.03em' }}>
              { basicInfo.name }
            </Typography>
            <Box component="dl" sx={{ m: 0, mt: 1.5, borderTop: '1px solid var(--line)' }}>
              { infoRows.map((row) => (
                <Box key={ row.id } sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 1.5, py: 1, borderBottom: '1px solid var(--line)' }}>
                  <Box component="dt" sx={{ ...monoSx, fontSize: '0.7rem' }}>{ row.label }</Box>
                  <Box component="dd" sx={{ m: 0, fontWeight: 600, fontSize: '0.95rem', textAlign: 'right' }}>{ row.value }</Box>
                </Box>
              )) }
            </Box>
          </Box>
        </Box>

        {/* 오른쪽: Now — 요즘 나의 상태 */}
        <Box component="section" aria-label="요즘 나의 상태">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, pb: 1.5, borderBottom: '1px solid var(--ink)' }}>
            <Typography sx={ monoSx }>Now</Typography>
            { now.status && (
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.5, border: '1px solid var(--ink)', borderRadius: 999, ...monoSx, color: 'var(--ink)' }}>
                <Box component="span" aria-hidden sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'var(--signal)' }} />
                { now.status }
              </Box>
            ) }
          </Box>
          <Box component="dl" sx={{ m: 0 }}>
            { now.items.map((item) => (
              <Box
                key={ item.id }
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '140px minmax(0, 1fr)' },
                  gap: { xs: 0.75, sm: 3 },
                  py: { xs: 2.5, md: 3.5 },
                  borderBottom: '1px solid var(--line)',
                  transition: 'border-color 200ms ease',
                  '&:hover': { borderColor: 'var(--signal)' },
                }}
              >
                <Box component="dt" sx={{ ...monoSx, pt: { sm: 0.75 } }}>{ item.label }</Box>
                <Box component="dd" sx={{ m: 0, fontWeight: 700, fontSize: { xs: '1.15rem', md: '1.45rem' }, lineHeight: 1.5, letterSpacing: '-0.02em', color: 'var(--ink)' }}>
                  { item.text }
                </Box>
              </Box>
            )) }
          </Box>
        </Box>
      </Box>

    </Box>
  );
}

export default memo(HomeAboutMe);
