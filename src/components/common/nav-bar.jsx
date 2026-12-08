import { AppBar, Box, Container, Tab, Tabs, Toolbar } from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { PROFILE } from '../landing/hero/profile-data';

/** 네비게이션 탭 목록 */
const navItems = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Projects', path: '/projects' },
];

/**
 * NavBar 컴포넌트
 * 상단에 고정되는 네비게이션 바입니다. 현재 경로에 맞는 탭에 밑줄이 표시됩니다.
 * 모바일에서는 로고와 탭이 위아래 두 줄로, 태블릿 이상에서는 한 줄 양 끝으로 배치됩니다.
 *
 * Props: 없음
 *
 * Example usage:
 * <NavBar />
 */
function NavBar() {
  const { pathname } = useLocation();
  // /projects/1 같은 하위 경로에서도 상위 탭(Projects)에 밑줄이 표시되도록 합니다.
  const currentItem = navItems.find(
    (item) => pathname === item.path || (item.path !== '/' && pathname.startsWith(`${item.path}/`)),
  );
  const currentTab = currentItem ? currentItem.path : false;

  return (
    <AppBar
      position="sticky"
      elevation={ 0 }
      sx={{
        bgcolor: 'var(--color-bg-primary)',
        color: 'var(--color-text-primary)',
        borderBottom: '1px solid var(--line)',
      }}
    >
      <Container maxWidth={ false } sx={{ maxWidth: 'var(--content-max)', px: { xs: 2, sm: 3, md: 5 } }}>
        <Toolbar
          disableGutters
          sx={{
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: { xs: 0.5, sm: 2 },
            pt: { xs: 1.5, sm: 0 },
          }}
        >
          <Box
            component={ RouterLink }
            to="/"
            aria-label={ `${PROFILE.nameKo} 포트폴리오 홈` }
            sx={{
              display: 'inline-flex',
              alignItems: 'baseline',
              gap: 1,
              color: 'var(--ink)',
              textDecoration: 'none',
              '&:hover': {
                color: 'var(--ink)',
                textDecoration: 'none',
              },
            }}
          >
            <Box
              component="span"
              sx={{ fontWeight: 800, fontSize: { xs: '1.25rem', md: '1.35rem' }, letterSpacing: '-0.03em', lineHeight: 1 }}
            >
              { PROFILE.nameKo }
            </Box>
            <Box
              component="span"
              lang="en"
              sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--graphite)' }}
            >
              { PROFILE.nameEn }
            </Box>
          </Box>

          <Tabs
            value={ currentTab }
            variant="fullWidth"
            aria-label="페이지 이동"
            sx={{
              width: { xs: '100%', sm: 'auto' },
              '& .MuiTabs-indicator': {
                bgcolor: 'var(--signal)',
                height: 2,
              },
            }}
          >
            { navItems.map(({ label, path }) => (
              <Tab
                key={ path }
                label={ label }
                value={ path }
                component={ RouterLink }
                to={ path }
                sx={{
                  minWidth: { xs: 0, sm: 100 },
                  fontFamily: 'var(--font-mono)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  fontWeight: 500,
                  fontSize: { xs: '0.75rem', md: '0.8rem' },
                  color: 'var(--color-text-secondary)',
                  '&:hover': {
                    color: 'var(--color-text-primary)',
                    textDecoration: 'none',
                  },
                  '&.Mui-selected': {
                    color: 'var(--color-text-primary)',
                  },
                }}
              />
            )) }
          </Tabs>
        </Toolbar>
      </Container>
    </AppBar>
  );
}

export default NavBar;
