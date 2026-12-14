import { useState } from 'react';
import { Alert, Box, CircularProgress, Dialog, Typography } from '@mui/material';
import GuestbookItem from './guestbook-item';

/** 처음에 보여줄 쪽지 개수 ('더 보기' 를 누를 때마다 이만큼 늘어남) */
const VISIBLE_STEP = 6;

/**
 * GuestbookList 컴포넌트
 * 방명록을 최신순 티켓 카드 그리드로 보여줍니다. (GuestbookPanel 안에서 사용)
 * 처음엔 6장만 보이고, '더 보기' 를 누르면 6장씩 더 펼쳐집니다.
 * 쪽지의 사진을 누르면 크게 볼 수 있습니다.
 *
 * Props:
 * @param {Array<object>} entries - 방명록 목록 [Required]
 * @param {boolean} isLoading - 불러오는 중 여부 [Required]
 * @param {string} loadError - 불러오기 실패 메시지 (없으면 빈 문자열) [Required]
 *
 * Example usage:
 * <GuestbookList entries={ entries } isLoading={ isLoading } loadError={ loadError } />
 */
function GuestbookList({ entries, isLoading, loadError }) {
  const [openPhoto, setOpenPhoto] = useState('');
  const [visibleCount, setVisibleCount] = useState(VISIBLE_STEP);

  const renderContent = () => {
    if (isLoading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress size={ 24 } sx={{ color: 'var(--ink)' }} />
        </Box>
      );
    }
    if (loadError) {
      return <Alert severity="error">{ loadError }</Alert>;
    }
    if (entries.length === 0) {
      return (
        <Typography sx={{ color: 'var(--graphite)', textAlign: 'center', py: 6, fontSize: '0.9rem' }}>
          아직 쪽지가 없어요.
          <br />
          첫 번째 쪽지를 남겨주세요
        </Typography>
      );
    }
    const hiddenCount = entries.length - visibleCount;
    return (
      <>
        <Box
          component="ul"
          sx={{
            listStyle: 'none',
            m: 0,
            p: 0,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' },
            gap: { xs: 2, md: 3 },
          }}
        >
          { entries.slice(0, visibleCount).map((entry, index) => (
            <GuestbookItem key={ entry.id } entry={ entry } number={ entries.length - index } onPhotoClick={ setOpenPhoto } />
          )) }
        </Box>

        { hiddenCount > 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: { xs: 4, md: 5 } }}>
            <Box
              component="button"
              type="button"
              onClick={ () => setVisibleCount((count) => count + VISIBLE_STEP) }
              sx={{
                px: 3,
                py: 1.2,
                border: '1px solid var(--ink)',
                borderRadius: 999,
                bgcolor: 'transparent',
                color: 'var(--ink)',
                font: 'inherit',
                fontWeight: 600,
                fontSize: '0.92rem',
                cursor: 'pointer',
                transition: 'background-color 200ms ease, color 200ms ease',
                '&:hover, &:focus-visible': { bgcolor: 'var(--ink)', color: 'var(--paper)' },
                '&:focus-visible': { outline: '3px solid var(--signal)', outlineOffset: 3 },
              }}
            >
              { `쪽지 더 보기 (${hiddenCount}) ↓` }
            </Box>
          </Box>
        ) }
      </>
    );
  };

  return (
    <>
      { renderContent() }

      <Dialog open={ Boolean(openPhoto) } onClose={ () => setOpenPhoto('') } maxWidth="md">
        { openPhoto && (
          <Box
            component="img"
            src={ openPhoto }
            alt="방명록 사진 원본"
            onClick={ () => setOpenPhoto('') }
            sx={{ display: 'block', maxWidth: '100%', maxHeight: '85vh', cursor: 'zoom-out' }}
          />
        ) }
      </Dialog>
    </>
  );
}

export default GuestbookList;
