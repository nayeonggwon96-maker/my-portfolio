import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { VALUES, VALUES_LEAD } from '../hero/profile-data';

const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.75rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--graphite)',
};

/**
 * ValuesSentence 컴포넌트
 * 핵심 가치 Look · Work · Talk 를 하나의 문장으로 보여줍니다.
 * - 문장: '화면은 Look 보기 좋게, Work 실제로 작동하게, 그리고 Talk 함께 이야기하며 만들어요.' (화면 가운데 정렬)
 * - 가치 단어(또는 아래 설명 칸)에 마우스를 올리면 단어에 분홍 밑줄이, 해당 설명 칸 위 선이 분홍으로 바뀝니다.
 * - 문구는 profile-data.js 의 VALUES(phrase · text · proof) · VALUES_LEAD 에서 고칩니다.
 *
 * Props: 없음
 *
 * Example usage:
 * <ValuesSentence />
 */
function ValuesSentence() {
  const [activeId, setActiveId] = useState(null);
  const sentence = `${VALUES_LEAD} ${VALUES.map((value) => `${value.title} ${value.phrase}`).join(' ')}`;

  return (
    <Box component="section" aria-label="일하는 방식" sx={{ mb: { xs: 10, md: 14 } }}>
      <Typography sx={{ ...monoSx, mb: { xs: 2.5, md: 3.5 }, textAlign: 'center' }}>How I work — 일하는 방식 세 가지</Typography>

      <Typography
        component="p"
        aria-label={ sentence }
        sx={{
          // 화면 정중앙에 놓고 양쪽 여백을 똑같이 둡니다. 줄 길이도 고르게 나눕니다(balance).
          m: 0,
          mx: 'auto',
          maxWidth: 1200,
          textAlign: 'center',
          textWrap: 'balance',
          fontWeight: 700,
          fontSize: { xs: 'clamp(1.7rem, 7.4vw, 2.4rem)', md: 'clamp(2.4rem, 4.4vw, 5.2rem)' },
          lineHeight: 1.22,
          letterSpacing: '-0.035em',
          color: '#B9B5AE',
        }}
      >
        <Box component="span" aria-hidden>
          { `${VALUES_LEAD} ` }
          { VALUES.map((value) => {
            const isActive = activeId === value.id;
            return (
              <Box component="span" key={ value.id }>
                <Box
                  component="span"
                  onPointerEnter={ () => setActiveId(value.id) }
                  onPointerLeave={ () => setActiveId(null) }
                  sx={{
                    position: 'relative',
                    display: 'inline-block',
                    px: '0.06em',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    color: 'var(--ink)',
                    // 마우스를 올리면 왼쪽부터 그어지는 분홍 밑줄
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      left: '0.06em',
                      right: '0.06em',
                      bottom: '0.04em',
                      height: '0.08em',
                      bgcolor: 'var(--signal)',
                      transform: isActive ? 'scaleX(1)' : 'scaleX(0)',
                      transformOrigin: 'left',
                      transition: 'transform 450ms cubic-bezier(0.2, 0.8, 0.2, 1)',
                    },
                    '@media (prefers-reduced-motion: reduce)': { '&::after': { transition: 'none' } },
                  }}
                >
                  { value.title }
                </Box>
                { ` ${value.phrase} ` }
              </Box>
            );
          }) }
        </Box>
      </Typography>

      {/* 가치마다 한 줄 설명 + 증거 */}
      <Box
        component="ul"
        aria-label="핵심 가치"
        sx={{ m: 0, mt: { xs: 5, md: 6 }, p: 0, listStyle: 'none', display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' }, gap: { xs: 3, md: 3.5 } }}
      >
        { VALUES.map((value, index) => (
          <Box
            component="li"
            key={ value.id }
            onPointerEnter={ () => setActiveId(value.id) }
            onPointerLeave={ () => setActiveId(null) }
            sx={{
              pt: 1.75,
              borderTop: '1px solid',
              borderColor: activeId === value.id ? 'var(--signal)' : 'var(--line)',
              transition: 'border-color 300ms ease',
            }}
          >
            <Typography sx={ monoSx }>{ `0${index + 1} · ${value.title} — ${value.ko}` }</Typography>
            <Typography component="h3" sx={{ m: 0, mt: 1, fontWeight: 700, fontSize: '1rem', lineHeight: 1.6 }}>{ value.text }</Typography>
            <Typography sx={{ mt: 0.5, fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--graphite)' }}>{ `→ ${value.proof}` }</Typography>
          </Box>
        )) }
      </Box>
    </Box>
  );
}

export default ValuesSentence;
