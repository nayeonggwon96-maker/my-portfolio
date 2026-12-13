import { useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useGuestbook } from '../../../hooks/use-guestbook';
import GuestbookPanel from './guestbook-panel';
import { CONTACT_ITEMS, SNS_LINKS } from './contact-data';

/** 이메일 · 위치 (contact-data.js 에서 고칩니다) */
const EMAIL = CONTACT_ITEMS.find((item) => item.id === 'email');
const LOCATION = CONTACT_ITEMS.find((item) => item.id === 'location');

/** 'Copied!' 가 보이는 시간(ms) */
const COPIED_DURATION = 1600;

const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.72rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

/** 어두운 화면 위 작은 링크 */
const quietLinkSx = {
  color: 'rgba(244, 242, 238, 0.72)',
  textDecoration: 'none',
  fontSize: '0.95rem',
  transition: 'color 200ms ease',
  '&:hover, &:focus-visible': { color: 'var(--paper)', textDecoration: 'none' },
};

/**
 * 누르면 이메일 주소를 복사하는 알약 버튼
 * 복사가 막힌 브라우저에서는 메일 앱을 엽니다.
 * @param {{ email: { value: string, href: string } }} props
 */
function CopyEmailButton({ email }) {
  const [isCopied, setIsCopied] = useState(false);
  const timerRef = useRef(0);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleClick = async () => {
    try {
      await navigator.clipboard.writeText(email.value);
      setIsCopied(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setIsCopied(false), COPIED_DURATION);
    } catch {
      window.location.href = email.href;
    }
  };

  return (
    <Box
      component="button"
      type="button"
      onClick={ handleClick }
      aria-label={ `이메일 주소 ${email.value} 복사하기` }
      sx={{
        display: 'inline-flex',
        // 좁은 화면에서는 'Click to copy' 를 이메일 아래로 내려 주소가 잘리지 않게 합니다.
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: 'center',
        gap: { xs: 0.5, sm: 1.75 },
        maxWidth: '100%',
        px: { xs: 3.5, md: 3.75 },
        py: { xs: 1.75, md: 2.25 },
        border: 0,
        borderRadius: 999,
        bgcolor: 'var(--paper)',
        color: 'var(--ink)',
        font: 'inherit',
        fontWeight: 700,
        fontSize: { xs: '1rem', md: 'clamp(1.1rem, 1.6vw, 1.5rem)' },
        letterSpacing: '-0.01em',
        cursor: 'pointer',
        transition: 'transform 300ms cubic-bezier(0.2, 0.8, 0.2, 1), background-color 300ms ease, color 300ms ease',
        '&:hover, &:focus-visible': { transform: 'scale(1.04)', bgcolor: 'var(--signal)', color: '#fff' },
        '&:focus-visible': { outline: '3px solid var(--paper)', outlineOffset: 4 },
        '@media (prefers-reduced-motion: reduce)': { '&:hover, &:focus-visible': { transform: 'none' } },
      }}
    >
      <Box component="span" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>{ email.value }</Box>
      <Box component="span" aria-live="polite" sx={{ ...monoSx, fontSize: '0.66rem', opacity: 0.6, whiteSpace: 'nowrap' }}>
        { isCopied ? 'Copied!' : 'Click to copy' }
      </Box>
    </Box>
  );
}

/**
 * ContactSection 컴포넌트
 * Home 페이지 마지막 섹션입니다.
 * - 검정 마무리 화면: 큰 'Let's make it work.' + 이메일 복사 버튼 + 메일 쓰기 · GitHub · 상태 · 위치 한 줄
 * - 방명록: 받은 쪽지 목록 (작성 폼은 '쪽지 남기기 +' 를 누를 때만 펼쳐짐)
 *
 * Props: 없음
 *
 * Example usage:
 * <ContactSection />
 */
function ContactSection() {
  const { entries, isLoading, loadError, addEntry } = useGuestbook();

  return (
    <Box component="section" id="contact" aria-labelledby="contact-title" sx={{ width: '100%' }}>
      {/* 검정 마무리 화면 (화면 너비 전체) */}
      <Box
        sx={{
          position: 'relative',
          width: '100vw',
          left: 'calc(50% - 50vw)',
          px: { xs: 2, sm: 3, md: 5 },
          pt: { xs: 12, md: 18 },
          pb: { xs: 10, md: 14 },
          bgcolor: 'var(--ink)',
          color: 'var(--paper)',
          textAlign: 'center',
        }}
      >
        <Typography sx={{ ...monoSx, color: 'rgba(244, 242, 238, 0.5)' }}>(05) — Contact</Typography>
        <Typography
          id="contact-title"
          component="h2"
          sx={{
            m: 0,
            mt: { xs: 3, md: 4 },
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: { xs: 'clamp(2.6rem, 13vw, 4.4rem)', md: 'clamp(4rem, 8.2vw, 11rem)' },
            lineHeight: 0.95,
            letterSpacing: '-0.03em',
          }}
        >
          Let&apos;s make it
          <br />
          <Box component="span" sx={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400, fontSize: '1.05em', letterSpacing: '-0.01em' }}>
            work
          </Box>
          <Box component="span" sx={{ color: 'var(--signal)' }}>.</Box>
        </Typography>

        <Typography sx={{ mt: { xs: 3, md: 3.5 }, mx: 'auto', maxWidth: 520, lineHeight: 1.7, color: 'rgba(244, 242, 238, 0.75)' }}>
          함께 만들 팀을 찾고 있어요. 편하게 메일 주세요.
        </Typography>

        { EMAIL && (
          <Box sx={{ mt: { xs: 4, md: 6 } }}>
            <CopyEmailButton email={ EMAIL } />
          </Box>
        ) }

        <Box
          component="ul"
          aria-label="연락 방법"
          sx={{ listStyle: 'none', m: 0, p: 0, mt: { xs: 4, md: 4.5 }, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', columnGap: { xs: 3, md: 4.5 }, rowGap: 1.5 }}
        >
          { EMAIL && (
            <li><Box component="a" href={ EMAIL.href } sx={ quietLinkSx }>메일 쓰기 ↗</Box></li>
          ) }
          { SNS_LINKS.map((link) => (
            <li key={ link.id }>
              <Box component="a" href={ link.href } target="_blank" rel="noopener noreferrer" aria-label={ `${link.label} ${link.handle} (새 창)` } sx={ quietLinkSx }>
                { `${link.name ?? link.label} ↗` }
              </Box>
            </li>
          )) }
          <Box component="li" sx={{ ...quietLinkSx, display: 'inline-flex', alignItems: 'center', gap: 1 }}>
            <Box component="span" aria-hidden sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'var(--signal)' }} />
            Open to work
          </Box>
          { LOCATION && <Box component="li" sx={ quietLinkSx }>{ LOCATION.value }</Box> }
        </Box>
      </Box>

      {/* 방명록 */}
      <Box sx={{ mt: { xs: 8, md: 12 } }}>
        <GuestbookPanel entries={ entries } isLoading={ isLoading } loadError={ loadError } onSubmit={ addEntry } />
      </Box>

      <Typography
        sx={{
          ...monoSx,
          mt: { xs: 8, md: 12 },
          pt: 2,
          borderTop: '1px solid var(--line)',
          display: 'flex',
          justifyContent: 'space-between',
          gap: 2,
          color: 'var(--graphite)',
        }}
      >
        <span>© 2026 Nayeong Kwon</span>
        <span>Designed by hand · Built with AI</span>
      </Typography>
    </Box>
  );
}

export default ContactSection;
