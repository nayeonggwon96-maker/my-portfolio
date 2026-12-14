import { Box, Typography } from '@mui/material';
import { formatDate } from '../../../utils/format-date';

/** 작은 모노 레이블 글자 */
const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.68rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--graphite)',
};

/**
 * GuestbookItem 컴포넌트
 * 방명록 한 개를 '티켓' 모양 카드로 보여줍니다.
 * 위: 번호 · 날짜 / 가운데: 메시지(+ 첨부 사진) / 점선 절취선 / 아래: 이모지 스탬프 + 이름 · 소속
 *
 * Props:
 * @param {object} entry - 방명록 데이터 (id, display_name, message, emoji, created_at 등) [Required]
 * @param {number} number - 카드에 찍을 순번 (오래된 쪽지가 1번) [Required]
 * @param {(url: string) => void} onPhotoClick - 사진 클릭 시 호출 [Required]
 *
 * Example usage:
 * <GuestbookItem entry={ entry } number={ 12 } onPhotoClick={ setOpenPhoto } />
 */
function GuestbookItem({ entry, number, onPhotoClick }) {
  const meta = [entry.affiliation, entry.age_group].filter(Boolean).join(' · ');

  return (
    <Box
      component="li"
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        border: '1px solid var(--ink)',
        bgcolor: 'var(--paper)',
        transition: 'transform 250ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 250ms ease',
        '&:hover': { transform: 'translate(-3px, -3px)', boxShadow: '6px 6px 0 var(--signal)' },
        '@media (prefers-reduced-motion: reduce)': { '&:hover': { transform: 'none' } },
      }}
    >
      {/* 번호 · 날짜 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, px: 2.25, py: 1.25, borderBottom: '1px solid var(--line)' }}>
        <Typography component="span" sx={{ ...monoSx, color: 'var(--ink)' }}>
          { `No. ${String(number).padStart(3, '0')}` }
        </Typography>
        <Typography component="time" dateTime={ entry.created_at } sx={ monoSx }>
          { formatDate(entry.created_at) }
        </Typography>
      </Box>

      {/* 메시지 + 사진 */}
      <Box sx={{ flex: 1, px: 2.25, pt: 2.25, pb: 2.5 }}>
        <Typography
          sx={{
            fontSize: '1rem',
            lineHeight: 1.65,
            color: 'var(--ink)',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          { entry.message }
        </Typography>

        { entry.photo_url && (
          <Box
            component="button"
            type="button"
            onClick={ () => onPhotoClick(entry.photo_url) }
            aria-label="사진 크게 보기"
            sx={{ display: 'block', mt: 2, p: 0, border: 0, bgcolor: 'transparent', cursor: 'zoom-in', width: '100%' }}
          >
            <Box
              component="img"
              src={ entry.photo_url }
              alt={ `${entry.display_name}님이 첨부한 사진` }
              loading="lazy"
              sx={{ display: 'block', width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', filter: 'grayscale(0.15)' }}
            />
          </Box>
        ) }
      </Box>

      {/* 절취선 */}
      <Box aria-hidden sx={{ mx: 2.25, borderTop: '1px dashed var(--graphite)', opacity: 0.6 }} />

      {/* 이모지 스탬프 + 작성자 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2.25, py: 1.75 }}>
        <Box
          aria-hidden
          sx={{
            flexShrink: 0,
            width: 38,
            height: 38,
            display: 'grid',
            placeItems: 'center',
            fontSize: '1.15rem',
            border: '1px dashed var(--ink)',
            borderRadius: '50%',
            transform: `rotate(${(entry.id % 5) * 6 - 12}deg)`,
          }}
        >
          { entry.emoji }
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--ink)' }}>
            { `From. ${entry.display_name}` }
          </Typography>
          { meta && (
            <Typography sx={{ fontSize: '0.78rem', color: 'var(--graphite)', overflowWrap: 'anywhere' }}>
              { meta }
            </Typography>
          ) }
        </Box>
      </Box>
    </Box>
  );
}

export default GuestbookItem;
