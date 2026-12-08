import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import App from './App.jsx';
import PortfolioProvider from './context/portfolio-provider';
import theme from './theme.js';
// 폰트: 한글 본문·제목(Pretendard) · 영문 디스플레이(Syne) · 강조 세리프(Instrument Serif) · 레이블(JetBrains Mono)
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import '@fontsource/syne/700.css';
import '@fontsource/syne/800.css';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import './index.css';

/**
 * HashRouter 사용 이유:
 * GitHub Pages 는 /about 같은 경로를 새로고침하면 404 가 나기 때문에
 * 주소에 # 을 붙이는 방식(/#/about)으로 라우팅합니다.
 */
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <ThemeProvider theme={ theme }>
        <CssBaseline />
        {/* About Me 데이터를 About 탭과 Home 탭이 함께 씁니다. */}
        <PortfolioProvider>
          <App />
        </PortfolioProvider>
      </ThemeProvider>
    </HashRouter>
  </React.StrictMode>,
);
