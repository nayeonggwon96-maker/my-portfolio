import { createTheme } from '@mui/material/styles';

/**
 * MUI 테마 — 모노톤 디자인 시스템
 * 색상 값은 index.css 의 CSS 변수(--ink, --paper …)와 같은 값입니다.
 * MUI 가 내부에서 hover 색 등을 계산할 수 있도록 var() 대신 HEX 값을 넣었습니다.
 * 시스템 다크모드 설정(prefers-color-scheme)에 따라 light / dark 가 자동 전환됩니다.
 */
const theme = createTheme({
  cssVariables: {
    colorSchemeSelector: 'media',
  },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#111111', contrastText: '#F4F2EE' },
        secondary: { main: '#FF5FA2', contrastText: '#111111' },
        background: { default: '#F4F2EE', paper: '#F4F2EE' },
        text: { primary: '#111111', secondary: '#6B6B6B', disabled: '#A3A3A3' },
        divider: '#D8D5CF',
      },
    },
    dark: {
      palette: {
        primary: { main: '#F4F2EE', contrastText: '#111111' },
        secondary: { main: '#FF5FA2', contrastText: '#111111' },
        background: { default: '#111111', paper: '#111111' },
        text: { primary: '#F4F2EE', secondary: '#A3A3A3', disabled: '#6B6B6B' },
        divider: '#333333',
      },
    },
  },
  typography: {
    fontFamily: "'Pretendard Variable', Pretendard, -apple-system, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif",
  },
  shape: {
    borderRadius: 4,
  },
});

export default theme;
