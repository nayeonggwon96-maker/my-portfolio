import { useState } from 'react';
import { Box, Chip, Tab, Tabs, Typography } from '@mui/material';

/**
 * AboutMeTabs 컴포넌트
 * 콘텐츠 섹션들을 탭으로 보여줍니다. 탭을 누르면 아래에 그 섹션의 내용이 나타납니다.
 * showInHome 이 true 인 섹션에는 'Home 에도 표시' 표시가 붙습니다.
 * 모바일에서는 탭 줄을 좌우로 밀어서 넘길 수 있습니다.
 *
 * Props:
 * @param {Array<{ id: string, title: string, content: string, showInHome: boolean }>} sections - 콘텐츠 섹션 목록 [Required]
 *
 * Example usage:
 * <AboutMeTabs sections={ aboutMeData.sections } />
 */
function AboutMeTabs({ sections }) {
  const [activeId, setActiveId] = useState(sections[0]?.id);
  const activeIndex = Math.max(0, sections.findIndex((section) => section.id === activeId));

  if (sections.length === 0) return null;

  return (
    <Box>
      <Tabs
        value={ activeIndex }
        onChange={ (_, index) => setActiveId(sections[index].id) }
        variant="scrollable"
        scrollButtons="auto"
        allowScrollButtonsMobile
        aria-label="About Me 콘텐츠"
        sx={{
          borderBottom: '1px solid var(--ink)',
          '& .MuiTabs-indicator': { height: 3, bgcolor: 'var(--signal)' },
          '& .MuiTab-root': {
            minHeight: 56,
            px: { xs: 2, md: 3 },
            fontSize: { xs: '0.95rem', md: '1.05rem' },
            fontWeight: 700,
            color: 'var(--graphite)',
            textTransform: 'none',
          },
          '& .MuiTab-root.Mui-selected': { color: 'var(--ink)' },
          '& .MuiTabs-scrollButtons': { color: 'var(--ink)' },
        }}
      >
        { sections.map((section, index) => (
          <Tab
            key={ section.id }
            id={ `about-tab-${section.id}` }
            aria-controls={ `about-panel-${section.id}` }
            label={ (
              <Box component="span" sx={{ display: 'inline-flex', alignItems: 'baseline', gap: 1 }}>
                <Box component="span" sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 400 }}>
                  { `(${String(index + 1).padStart(2, '0')})` }
                </Box>
                { section.title }
              </Box>
            ) }
          />
        )) }
      </Tabs>

      { sections.map((section, index) => (
        <Box
          key={ section.id }
          role="tabpanel"
          id={ `about-panel-${section.id}` }
          aria-labelledby={ `about-tab-${section.id}` }
          hidden={ index !== activeIndex }
          sx={{ py: { xs: 4, md: 6 } }}
        >
          { index === activeIndex && (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '4fr 8fr' }, gap: { xs: 2, md: 6 } }}>
              <Box>
                <Typography component="h2" sx={{ m: 0, fontWeight: 800, fontSize: { xs: '1.5rem', md: '1.9rem' }, lineHeight: 1.2, letterSpacing: '-0.03em' }}>
                  { section.title }
                </Typography>
                { section.showInHome && (
                  <Chip
                    label="Home 에도 표시"
                    size="small"
                    variant="outlined"
                    sx={{ mt: 1.5, borderColor: 'var(--ink)', color: 'var(--ink)', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', letterSpacing: '0.04em' }}
                  />
                ) }
              </Box>
              <Typography sx={{ fontSize: { xs: '1.1rem', md: '1.35rem' }, lineHeight: 1.8, color: 'var(--ink)', maxWidth: 720 }}>
                { section.content }
              </Typography>
            </Box>
          ) }
        </Box>
      )) }
    </Box>
  );
}

export default AboutMeTabs;
