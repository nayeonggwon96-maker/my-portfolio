import { Box, Typography } from '@mui/material';
import { useGuestbook } from '../../../hooks/use-guestbook';
import SectionHeader from '../../ui/section-header';
import ContactInfoCard from './contact-info-card';
import GuestbookPanel from './guestbook-panel';
import SnsLinksCard from './sns-links-card';
import { CONTACT_ITEMS } from './contact-data';

/** 화면 맨 아래 크게 보여줄 이메일 */
const EMAIL = CONTACT_ITEMS.find((item) => item.id === 'email');

/**
 * ContactSection 컴포넌트
 * Home 페이지 마지막 섹션입니다.
 * - 큰 마무리 문장 + 큰 이메일 링크
 * - 연락처 | SNS (좌우 2칸)
 * - 방명록 (쪽지 남기기 + 받은 쪽지, 가로 전체) — 소통 능력을 보여주는 장치
 * 모바일에서는 한 줄에 하나씩 세로로 쌓입니다.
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
      <SectionHeader
        index="05"
        label="Contact"
        id="contact-title"
        title={ (
          <>
            Let&apos;s make it
            <br />
            <Box component="span" sx={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400, letterSpacing: '-0.01em' }}>
              work
            </Box>
            <Box component="span" sx={{ color: 'var(--signal)' }}>.</Box>
          </>
        ) }
      />

      { EMAIL && (
        <Box
          component="a"
          href={ EMAIL.href }
          sx={{
            display: 'inline-block',
            mb: { xs: 6, md: 10 },
            fontWeight: 800,
            fontSize: { xs: '1.3rem', sm: '2rem', md: '2.8rem' },
            letterSpacing: '-0.03em',
            wordBreak: 'break-all',
            color: 'var(--ink)',
            backgroundImage: 'linear-gradient(var(--signal), var(--signal))',
            backgroundSize: '0% 3px',
            backgroundPosition: '0 100%',
            backgroundRepeat: 'no-repeat',
            transition: 'background-size 400ms ease',
            '&:hover': { color: 'var(--ink)', textDecoration: 'none', backgroundSize: '100% 3px' },
          }}
        >
          { `${EMAIL.value} ↗` }
        </Box>
      ) }

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: { xs: 2, md: 4 }, borderTop: '1px solid var(--ink)', pt: { xs: 2, md: 3 } }}>
        <ContactInfoCard />
        <SnsLinksCard />
        <Box sx={{ gridColumn: '1 / -1', mt: { xs: 4, md: 6 } }}>
          <GuestbookPanel entries={ entries } isLoading={ isLoading } loadError={ loadError } onSubmit={ addEntry } />
        </Box>
      </Box>

      <Typography
        sx={{
          mt: { xs: 8, md: 12 },
          pt: 2,
          borderTop: '1px solid var(--line)',
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.75rem',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--graphite)',
        }}
      >
        <span>© 2026 Nayeong Kwon</span>
        <span>Designed &amp; built by hand</span>
      </Typography>
    </Box>
  );
}

export default ContactSection;
