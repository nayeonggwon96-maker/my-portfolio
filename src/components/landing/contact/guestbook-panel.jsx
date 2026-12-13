import { useId, useState } from 'react';
import { Box, Collapse, Typography } from '@mui/material';
import GuestbookForm from './guestbook-form';
import GuestbookList from './guestbook-list';

/** 작은 모노 레이블 글자 */
const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.72rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--graphite)',
};

/** 테두리만 있는 둥근 버튼 (마우스를 올리면 검정으로 채워짐) */
const outlineButtonSx = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 1,
  px: 2.25,
  py: 1.1,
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
};

/**
 * GuestbookPanel 컴포넌트
 * 방명록 — 받은 쪽지 목록을 가볍게 보여주고, '쪽지 남기기 +' 를 누를 때만 작성 폼이 펼쳐집니다.
 *
 * Props:
 * @param {Array<object>} entries - 방명록 목록 [Required]
 * @param {boolean} isLoading - 불러오는 중 여부 [Required]
 * @param {string} loadError - 불러오기 실패 메시지 (없으면 빈 문자열) [Required]
 * @param {(form: object, photoFile: File|null) => Promise<void>} onSubmit - 방명록 저장 함수 [Required]
 *
 * Example usage:
 * <GuestbookPanel entries={ entries } isLoading={ isLoading } loadError={ loadError } onSubmit={ addEntry } />
 */
function GuestbookPanel({ entries, isLoading, loadError, onSubmit }) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const formId = useId();
  const countLabel = isLoading || loadError ? '받은 쪽지' : `받은 쪽지 ${entries.length}장`;

  return (
    <Box component="section" aria-labelledby={ `${formId}-title` }>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          flexWrap: 'wrap',
          py: { xs: 2, md: 2.5 },
          borderTop: '1px solid var(--ink)',
        }}
      >
        <Box>
          <Typography sx={ monoSx }>Guestbook — 편하게 쪽지 남겨주세요</Typography>
          <Typography id={ `${formId}-title` } component="h3" sx={{ m: 0, mt: 0.5, fontWeight: 700, fontSize: { xs: '1.15rem', md: '1.3rem' } }}>
            { countLabel }
          </Typography>
        </Box>
        <Box
          component="button"
          type="button"
          aria-expanded={ isFormOpen }
          aria-controls={ formId }
          onClick={ () => setIsFormOpen((open) => !open) }
          sx={ outlineButtonSx }
        >
          { isFormOpen ? '닫기 −' : '쪽지 남기기 +' }
        </Box>
      </Box>

      <Collapse in={ isFormOpen } timeout={ 450 }>
        <Box id={ formId } sx={{ maxWidth: 760, pt: 1, pb: { xs: 4, md: 5 } }}>
          <GuestbookForm onSubmit={ onSubmit } />
        </Box>
      </Collapse>

      <Box sx={{ pt: { xs: 1, md: 1.5 } }}>
        <GuestbookList entries={ entries } isLoading={ isLoading } loadError={ loadError } />
      </Box>
    </Box>
  );
}

export default GuestbookPanel;
