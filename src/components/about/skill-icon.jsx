import { Box } from '@mui/material';
import CodeRoundedIcon from '@mui/icons-material/CodeRounded';
import DashboardCustomizeRoundedIcon from '@mui/icons-material/DashboardCustomizeRounded';
import { SIMPLE_LOGOS } from './skill-logos';

/**
 * Adobe 앱 로고 (Simple Icons 에서 빠져 있어서 앱 아이콘 모양 — 둥근 사각형 + 두 글자 — 으로 직접 그립니다)
 */
const ADOBE_LOGOS = {
  photoshop: { letters: 'Ps', background: '#001E36', color: '#31A8FF' },
  illustrator: { letters: 'Ai', background: '#330000', color: '#FF9A00' },
};

/** 특정 프로그램이 아닌 기술은 일반 아이콘으로 */
const GENERIC_ICONS = {
  uiux: DashboardCustomizeRoundedIcon,
};

/** 다른 이름으로 같은 로고를 쓰는 경우 (React Native 는 React 와 같은 로고, Java 는 OpenJDK 로고) */
const LOGO_ALIASES = {
  'react-native': 'react',
  java: 'openjdk',
};

/** 검정에 가까운 브랜드 색이면 true — 어두운 화면에서 안 보이지 않도록 테마 색으로 대신 그립니다. */
function isNearBlack(hex) {
  const value = parseInt(hex.slice(1), 16);
  const red = (value >> 16) & 255;
  const green = (value >> 8) & 255;
  const blue = value & 255;
  return (red * 0.299 + green * 0.587 + blue * 0.114) / 255 < 0.15;
}

/**
 * SkillIcon 컴포넌트
 * 옅은 바탕의 작은 정사각형 안에 프로그램 · 언어의 실제 로고를 그립니다.
 * - icon 이름이 skill-logos.js 에 있으면 그 로고를 브랜드 색으로
 * - photoshop · illustrator 는 Adobe 앱 아이콘 모양으로
 * - 그 밖에는 일반 아이콘으로 (모르는 이름이면 코드 아이콘)
 *
 * Props:
 * @param {string} icon - skills-data.js 의 icon 이름 (예: 'html5', 'figma', 'photoshop') [Required]
 * @param {number} size - 바깥 상자 크기(px) [Optional, 기본값: 44]
 *
 * Example usage:
 * <SkillIcon icon="figma" />
 */
function SkillIcon({ icon, size = 44 }) {
  const logoKey = LOGO_ALIASES[icon] ?? icon;
  const simpleLogo = SIMPLE_LOGOS[logoKey];
  const adobeLogo = ADOBE_LOGOS[logoKey];
  const GenericIcon = GENERIC_ICONS[logoKey] ?? CodeRoundedIcon;
  const logoSize = Math.round(size * 0.56);

  let content;
  if (simpleLogo) {
    content = (
      <Box component="svg" viewBox="0 0 24 24" sx={{ width: logoSize, height: logoSize, display: 'block' }}>
        <path d={ simpleLogo.path } fill={ isNearBlack(simpleLogo.hex) ? 'var(--ink)' : simpleLogo.hex } />
      </Box>
    );
  } else if (adobeLogo) {
    content = (
      <Box component="svg" viewBox="0 0 24 24" sx={{ width: Math.round(size * 0.64), height: Math.round(size * 0.64), display: 'block' }}>
        <rect width="24" height="24" rx="5" fill={ adobeLogo.background } />
        <text
          x="12"
          y="16.4"
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="'Pretendard Variable', Pretendard, -apple-system, sans-serif"
          letterSpacing="-0.3"
          fill={ adobeLogo.color }
        >
          { adobeLogo.letters }
        </text>
      </Box>
    );
  } else {
    content = <GenericIcon sx={{ fontSize: logoSize, color: 'var(--ink)' }} />;
  }

  return (
    <Box
      aria-hidden
      sx={{
        flexShrink: 0,
        width: size,
        height: size,
        display: 'grid',
        placeItems: 'center',
        borderRadius: '4px',
        border: '1px solid var(--line)',
        bgcolor: 'var(--paper-deep)',
      }}
    >
      { content }
    </Box>
  );
}

export default SkillIcon;
