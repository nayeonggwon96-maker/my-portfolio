import { lazy, Suspense } from 'react';
import { Box, CircularProgress, Container } from '@mui/material';
import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/common/nav-bar';
import HomePage from './pages/home-page';

/**
 * 첫 화면(Home)이 아닌 페이지는 필요할 때 내려받습니다. (코드 분할로 첫 로딩 속도 개선)
 */
const AboutPage = lazy(() => import('./pages/about-page'));
const ProjectsPage = lazy(() => import('./pages/projects-page'));
const ProjectDetailPage = lazy(() => import('./pages/project-detail-page'));

/** 페이지 코드를 내려받는 동안 보여줄 로딩 표시 */
const pageFallback = (
  <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
    <CircularProgress aria-label="페이지 불러오는 중" sx={{ color: 'var(--ink)' }} />
  </Box>
);

/**
 * 앱 최상위 레이아웃
 * - 상단: 네비게이션 바
 * - 본문: 반응형 중앙 정렬 영역 안에 페이지별 라우트 표시
 */
function App() {
  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'var(--color-bg-primary)',
        color: 'var(--color-text-primary)',
      }}
    >
      <NavBar />

      <Box
        component="main"
        sx={{
          flex: 1,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
        }}
      >
        {/* 화면 너비에 맞춰 넓게 사용 (상한 --content-max), 좌우 여백은 화면 크기에 따라 */}
        <Container maxWidth={ false } sx={{ maxWidth: 'var(--content-max)', px: { xs: 2, sm: 3, md: 5 }, py: { xs: 2, md: 3 } }}>
          <Suspense fallback={ pageFallback }>
            <Routes>
              <Route path="/" element={ <HomePage /> } />
              <Route path="/about" element={ <AboutPage /> } />
              <Route path="/projects" element={ <ProjectsPage /> } />
              <Route path="/projects/:projectId" element={ <ProjectDetailPage /> } />
              <Route path="*" element={ <Navigate to="/" replace /> } />
            </Routes>
          </Suspense>
        </Container>
      </Box>
    </Box>
  );
}

export default App;
