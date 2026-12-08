import { Box } from '@mui/material';
import DiamondRoundedIcon from '@mui/icons-material/DiamondRounded';
import PaletteRoundedIcon from '@mui/icons-material/PaletteRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import HubRoundedIcon from '@mui/icons-material/HubRounded';
import TrackChangesRoundedIcon from '@mui/icons-material/TrackChangesRounded';
import AutoFixHighRoundedIcon from '@mui/icons-material/AutoFixHighRounded';
import DrawRoundedIcon from '@mui/icons-material/DrawRounded';
import DashboardCustomizeRoundedIcon from '@mui/icons-material/DashboardCustomizeRounded';
import SpaRoundedIcon from '@mui/icons-material/SpaRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import CodeRoundedIcon from '@mui/icons-material/CodeRounded';
import DnsRoundedIcon from '@mui/icons-material/DnsRounded';
import TerminalRoundedIcon from '@mui/icons-material/TerminalRounded';
import CoffeeRoundedIcon from '@mui/icons-material/CoffeeRounded';
import AccountTreeRoundedIcon from '@mui/icons-material/AccountTreeRounded';
import PhoneIphoneRoundedIcon from '@mui/icons-material/PhoneIphoneRounded';
import StorageRoundedIcon from '@mui/icons-material/StorageRounded';

/** skills-data.js 의 icon 이름 → MUI 아이콘 */
const SKILL_ICONS = {
  'orange-diamond': DiamondRoundedIcon,
  palette: PaletteRoundedIcon,
  zap: BoltRoundedIcon,
  atom: HubRoundedIcon,
  target: TrackChangesRoundedIcon,
  retouch: AutoFixHighRoundedIcon,
  pen: DrawRoundedIcon,
  layout: DashboardCustomizeRoundedIcon,
  leaf: SpaRoundedIcon,
  shield: ShieldRoundedIcon,
  code: CodeRoundedIcon,
  server: DnsRoundedIcon,
  terminal: TerminalRoundedIcon,
  coffee: CoffeeRoundedIcon,
  branch: AccountTreeRoundedIcon,
  phone: PhoneIphoneRoundedIcon,
  database: StorageRoundedIcon,
};

/**
 * SkillIcon 컴포넌트
 * 카테고리 색 테두리의 작은 정사각형 안에 기술 아이콘을 그립니다. 모르는 이름이면 코드 아이콘을 씁니다.
 *
 * Props:
 * @param {string} icon - skills-data.js 의 icon 이름 [Required]
 * @param {string} color - 카테고리 색 [Required]
 * @param {number} size - 바깥 상자 크기(px) [Optional, 기본값: 44]
 *
 * Example usage:
 * <SkillIcon icon="palette" color="#FF5FA2" />
 */
function SkillIcon({ icon, color, size = 44 }) {
  const IconComponent = SKILL_ICONS[icon] ?? CodeRoundedIcon;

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
        border: `1px solid ${color}`,
        // 카테고리 색을 아주 옅게 깐 바탕
        bgcolor: `${color}1A`,
        color,
      }}
    >
      <IconComponent sx={{ fontSize: size * 0.55 }} />
    </Box>
  );
}

export default SkillIcon;
