import { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { keyframes } from '@emotion/react';

import { COUNT_DURATION, INTRO_SEEN_KEY, LIFT_DURATION } from './intro-timing';

/**
 * IntroLoader 컴포넌트
 * 첫 방문 때 잉크색 화면에서 0% → 100% 숫자가 올라간 뒤 화면이 위로 걷히며 사이트가 나타납니다.
 *
 * Props:
 * @param {() => void} onDone - 로딩 화면이 사라진 뒤 호출 [Optional]
 *
 * Example usage:
 * { isIntroPlaying && <IntroLoader onDone={ () => setIsIntroPlaying(false) } /> }
 */
export function IntroLoader({ onDone }) {
  const [percent, setPercent] = useState(0);
  const [isLifting, setIsLifting] = useState(false);

  useEffect(() => {
    let frameId = 0;
    let liftTimer = 0;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / COUNT_DURATION, 1);
      // 처음엔 빠르고 끝에서 천천히 (easeOutCubic)
      setPercent(Math.round((1 - (1 - progress) ** 3) * 100));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setIsLifting(true);
        liftTimer = window.setTimeout(() => {
          try { window.localStorage.setItem(INTRO_SEEN_KEY, '1'); } catch { /* 저장 실패는 무시 */ }
          onDone?.();
        }, LIFT_DURATION);
      }
    };
    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(liftTimer);
    };
  }, [onDone]);

  return (
    <Box
      aria-hidden
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        p: { xs: 3, md: 5 },
        bgcolor: '#111111',
        color: '#F4F2EE',
        transform: isLifting ? 'translateY(-100%)' : 'translateY(0)',
        transition: `transform ${LIFT_DURATION}ms cubic-bezier(0.76, 0, 0.24, 1)`,
      }}
    >
      <Box sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', letterSpacing: '0.08em' }}>
        NAYEONG KWON — PORTFOLIO
      </Box>
      <Box
        sx={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: { xs: '5rem', md: '9rem' },
          lineHeight: 0.85,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        { percent }
        <Box component="span" sx={{ color: 'var(--signal)' }}>%</Box>
      </Box>
    </Box>
  );
}

/**
 * SeoulClock 컴포넌트
 * 서울 현재 시각을 'SEOUL 14:05' 형태로 보여줍니다. (매거진 표지 같은 장식 요소)
 *
 * Example usage:
 * <SeoulClock />
 */
export function SeoulClock() {
  const format = () => new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Seoul',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
  const [time, setTime] = useState(format);

  useEffect(() => {
    const timer = window.setInterval(() => setTime(format()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  return <span>{ `SEOUL ${time} KST` }</span>;
}

/** 키워드 띠가 왼쪽으로 끝없이 흐르는 효과 (같은 목록을 두 번 이어 붙여 절반만큼 이동) */
const marquee = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
`;

/**
 * KeywordMarquee 컴포넌트
 * 키워드가 화면 아래에서 천천히 흘러가는 띠입니다. '동작 줄이기' 설정이면 멈춰 있습니다.
 *
 * Props:
 * @param {string[]} keywords - 흘려보낼 키워드 [Required]
 *
 * Example usage:
 * <KeywordMarquee keywords={ ['Web Design', 'UI'] } />
 */
export function KeywordMarquee({ keywords }) {
  const items = [...keywords, ...keywords];

  return (
    <Box
      aria-hidden
      sx={{
        overflow: 'hidden',
        py: 1.5,
        borderTop: '1px solid var(--ink)',
        borderBottom: '1px solid var(--ink)',
        maskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          width: 'max-content',
          animation: `${marquee} 32s linear infinite`,
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }}
      >
        { items.map((keyword, index) => (
          <Box
            // 같은 키워드가 두 번 나오므로 순서를 함께 사용합니다.
            // eslint-disable-next-line react/no-array-index-key
            key={ `${keyword}-${index}` }
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              pr: 3,
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: { xs: '1rem', md: '1.25rem' },
              textTransform: 'uppercase',
              letterSpacing: '0.02em',
              whiteSpace: 'nowrap',
            }}
          >
            { keyword }
            <Box component="span" sx={{ color: 'var(--signal)', fontSize: '0.8em' }}>✦</Box>
          </Box>
        )) }
      </Box>
    </Box>
  );
}
