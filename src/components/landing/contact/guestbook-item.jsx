import { Box, Typography } from '@mui/material';
import PhotoOutlinedIcon from '@mui/icons-material/PhotoOutlined';

/**
 * GuestbookItem 컴포넌트
 * 흐르는 띠(GuestbookList) 위의 쪽지 한 개를 알약 모양 버튼으로 보여줍니다.
 * 메시지는 첫 줄만 말줄임으로 보이고, 누르면 쪽지 전체를 여는 onOpen 이 호출됩니다.
 *
 * Props:
 * @param {object} entry - 방명록 데이터 (id, display_name, message, emoji, photo_url 등) [Required]
 * @param {boolean} isDark - 검정 알약으로 칠할지 여부 (띠에 리듬을 주기 위함) [Optional, 기본값: false]
 * @param {boolean} isClone - 끊김 없이 돌기 위해 복제한 칸이면 true (스크린리더 · 탭 이동에서 제외) [Optional, 기본값: false]
 * @param {(entry: object) => void} onOpen - 눌렀을 때 호출 [Required]
 *
 * Example usage:
 * <GuestbookItem entry={ entry } onOpen={ setOpenEntry } />
 */
function GuestbookItem({ entry, isDark = false, isClone = false, onOpen }) {
  const firstLine = entry.message.split('\n')[0];

  return (
    <Box
      component="li"
      aria-hidden={ isClone || undefined }
      sx={{ flexShrink: 0, listStyle: 'none' }}
    >
      <Box
        component="button"
        type="button"
        tabIndex={ isClone ? -1 : undefined }
        onClick={ () => onOpen(entry) }
        aria-label={ `${entry.display_name}님의 쪽지 전체 보기` }
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          maxWidth: { xs: 300, md: 440 },
          py: 1.25,
          pl: 1.25,
          pr: 2.75,
          border: '1px solid var(--ink)',
          borderRadius: 999,
          bgcolor: isDark ? 'var(--ink)' : 'var(--paper)',
          color: isDark ? 'var(--paper)' : 'var(--ink)',
          font: 'inherit',
          textAlign: 'left',
          whiteSpace: 'nowrap',
          cursor: 'pointer',
          transition: 'border-color 200ms ease, box-shadow 200ms ease',
          '&:hover, &:focus-visible': { borderColor: 'var(--signal)', boxShadow: '0 0 0 1px var(--signal)' },
          '&:focus-visible': { outline: '3px solid var(--signal)', outlineOffset: 3 },
        }}
      >
        <Box
          aria-hidden
          sx={{
            flexShrink: 0,
            width: 38,
            height: 38,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            fontSize: '1.15rem',
            bgcolor: isDark ? 'rgba(244, 242, 238, 0.12)' : 'var(--paper-deep)',
          }}
        >
          { entry.emoji }
        </Box>

        <Typography component="span" sx={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.98rem' }}>
          { firstLine }
        </Typography>

        { entry.photo_url && (
          <PhotoOutlinedIcon aria-label="사진 첨부" sx={{ flexShrink: 0, fontSize: 18, opacity: 0.6 }} />
        ) }

        <Typography
          component="span"
          sx={{ flexShrink: 0, fontFamily: 'var(--font-mono)', fontSize: '0.7rem', letterSpacing: '0.04em', color: isDark ? 'rgba(244, 242, 238, 0.55)' : 'var(--graphite)' }}
        >
          { `— ${entry.display_name}` }
        </Typography>
      </Box>
    </Box>
  );
}

export default GuestbookItem;
