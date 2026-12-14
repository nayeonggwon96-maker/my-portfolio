import { useState } from 'react';
import { keyframes } from '@emotion/react';
import { Alert, Box, CircularProgress, Dialog, IconButton, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useMotionAllowed } from '../../../hooks/use-motion-allowed';
import { formatDate } from '../../../utils/format-date';
import GuestbookItem from './guestbook-item';

/** 쪽지가 이 개수 이상이면 두 줄에 나눠 담고, 적으면 두 줄 모두에 전부 보여줍니다. */
const SPLIT_ROW_MIN = 4;

/** 한 줄이 화면을 채우도록, 쪽지가 적으면 이 개수가 될 때까지 반복해서 채웁니다. */
const MIN_PER_ROW = 6;

/** 알약 한 개가 지나가는 데 걸리는 시간(초) — 클수록 느리게 흐릅니다. */
const SECONDS_PER_ITEM = 6;

/** 띠 전체 길이의 절반(= 원본 한 벌)만큼 왼쪽으로 이동하면 처음과 똑같은 모습이 되어 끊김 없이 이어집니다. */
const slide = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
`;

/**
 * 짧은 목록을 최소 개수가 될 때까지 반복합니다.
 * @param {Array<object>} items - 원본 쪽지 목록
 * @returns {Array<{ entry: object, isClone: boolean }>} 원본은 isClone=false, 채운 복제는 true
 */
function fillRow(items) {
  const filled = items.map((entry) => ({ entry, isClone: false }));
  for (let i = 0; filled.length < MIN_PER_ROW; i += 1) {
    filled.push({ entry: items[i % items.length], isClone: true });
  }
  return filled;
}

/**
 * MarqueeRow 컴포넌트
 * 쪽지 알약들을 한 줄로 끝없이 흘려보냅니다. 마우스를 올리거나 키보드로 들어오면 멈춥니다.
 * '동작 줄이기' 설정이면 흐르지 않고 여러 줄로 감싸서 보여줍니다.
 *
 * Props:
 * @param {Array<object>} items - 이 줄에 들어갈 쪽지 [Required]
 * @param {boolean} isReverse - 오른쪽으로 흐를지 여부 [Optional, 기본값: false]
 * @param {number} darkOffset - 몇 번째 알약부터 검정으로 칠할지 (줄마다 리듬을 다르게) [Optional, 기본값: 1]
 * @param {boolean} isDuplicate - 다른 줄과 같은 쪽지를 반복하는 줄이면 true (스크린리더 · 탭 이동에서 제외) [Optional, 기본값: false]
 * @param {(entry: object) => void} onOpen - 알약을 눌렀을 때 호출 [Required]
 */
function MarqueeRow({ items, isReverse = false, darkOffset = 1, isDuplicate = false, onOpen }) {
  const isAnimated = useMotionAllowed();
  const isDark = (index) => index % 3 === darkOffset;

  if (!isAnimated) {
    // 흐르지 않는 화면에서는 같은 쪽지를 두 번 보여줄 필요가 없습니다.
    if (isDuplicate) return null;
    return (
      <Box component="ul" sx={{ m: 0, p: 0, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2 }}>
        { items.map((entry, index) => (
          <GuestbookItem key={ entry.id } entry={ entry } isDark={ isDark(index) } onOpen={ onOpen } />
        )) }
      </Box>
    );
  }

  const row = fillRow(items).map((cell) => (isDuplicate ? { ...cell, isClone: true } : cell));
  // 같은 내용을 두 벌 이어 붙여야 -50% 이동 후 처음으로 돌아가도 이음새가 보이지 않습니다.
  const track = [...row, ...row.map((cell) => ({ ...cell, isClone: true }))];

  return (
    <Box
      sx={{
        overflow: 'hidden',
        py: 0.75,
        // 양 끝을 흐리게 해서 알약이 스르륵 나타나고 사라지게 합니다.
        maskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
        '&:hover > ul, &:focus-within > ul': { animationPlayState: 'paused' },
      }}
    >
      <Box
        component="ul"
        sx={{
          m: 0,
          p: 0,
          display: 'flex',
          width: 'max-content',
          // gap 대신 오른쪽 여백을 써야 두 벌의 길이가 정확히 같아집니다.
          '& > li': { mr: 2 },
          animation: `${slide} ${row.length * SECONDS_PER_ITEM}s linear infinite`,
          animationDirection: isReverse ? 'reverse' : 'normal',
        }}
      >
        { track.map((cell, index) => (
          <GuestbookItem
            // 같은 쪽지가 여러 번 나오므로 위치(index)까지 key 에 넣습니다.
            key={ `${cell.entry.id}-${index}` }
            entry={ cell.entry }
            isDark={ isDark(index % row.length) }
            isClone={ cell.isClone }
            onOpen={ onOpen }
          />
        )) }
      </Box>
    </Box>
  );
}

/**
 * NoteDialog 컴포넌트
 * 알약을 누르면 쪽지 전체(메시지 · 작성자 · 날짜 · 사진)를 보여줍니다.
 *
 * Props:
 * @param {object|null} entry - 보여줄 쪽지 (없으면 닫힘) [Required]
 * @param {() => void} onClose - 닫기 [Required]
 */
function NoteDialog({ entry, onClose }) {
  const meta = entry ? [entry.affiliation, entry.age_group].filter(Boolean).join(' · ') : '';

  return (
    <Dialog
      open={ Boolean(entry) }
      onClose={ onClose }
      maxWidth="sm"
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: '4px', bgcolor: 'var(--paper)', color: 'var(--ink)', border: '1px solid var(--ink)', boxShadow: '8px 8px 0 var(--signal)' } } }}
      aria-labelledby="guestbook-note-title"
    >
      { entry && (
        <Box sx={{ position: 'relative', p: { xs: 3, md: 4 } }}>
          <IconButton aria-label="닫기" onClick={ onClose } sx={{ position: 'absolute', top: 12, right: 12, color: 'var(--ink)' }}>
            <CloseIcon fontSize="small" />
          </IconButton>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pr: 5 }}>
            <Box aria-hidden sx={{ width: 44, height: 44, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: '1.3rem', bgcolor: 'var(--paper-deep)' }}>
              { entry.emoji }
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography id="guestbook-note-title" component="h4" sx={{ m: 0, fontWeight: 700, fontSize: '1rem' }}>
                { `From. ${entry.display_name}` }
              </Typography>
              <Typography sx={{ fontSize: '0.8rem', color: 'var(--graphite)' }}>
                { [meta, formatDate(entry.created_at)].filter(Boolean).join(' · ') }
              </Typography>
            </Box>
          </Box>

          <Typography sx={{ mt: 3, fontSize: '1.05rem', lineHeight: 1.7, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            { entry.message }
          </Typography>

          { entry.photo_url && (
            <Box
              component="img"
              src={ entry.photo_url }
              alt={ `${entry.display_name}님이 첨부한 사진` }
              sx={{ display: 'block', mt: 3, width: '100%', maxHeight: '60vh', objectFit: 'contain', bgcolor: 'var(--paper-deep)' }}
            />
          ) }
        </Box>
      ) }
    </Dialog>
  );
}

/**
 * GuestbookList 컴포넌트
 * 방명록을 '흐르는 띠'로 보여줍니다. (GuestbookPanel 안에서 사용)
 * 항상 두 줄이 서로 반대 방향으로 흐릅니다. 4장 이상이면 두 줄에 나눠 담고, 적으면 두 줄 모두에 전부 보여줍니다.
 * 알약을 누르면 쪽지 전체가 열립니다.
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
  const [openEntry, setOpenEntry] = useState(null);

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
    const isSplit = entries.length >= SPLIT_ROW_MIN;
    const topRow = isSplit ? entries.filter((_, index) => index % 2 === 0) : entries;
    // 쪽지가 적을 때 아랫줄은 순서를 뒤집어서 윗줄과 같은 모양이 나란히 붙지 않게 합니다.
    const bottomRow = isSplit ? entries.filter((_, index) => index % 2 === 1) : [...entries].reverse();
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1.5, md: 2 } }}>
        <MarqueeRow items={ topRow } onOpen={ setOpenEntry } />
        <MarqueeRow items={ bottomRow } isReverse darkOffset={ 0 } isDuplicate={ !isSplit } onOpen={ setOpenEntry } />
      </Box>
    );
  };

  return (
    <>
      { renderContent() }
      <NoteDialog entry={ openEntry } onClose={ () => setOpenEntry(null) } />
    </>
  );
}

export default GuestbookList;
