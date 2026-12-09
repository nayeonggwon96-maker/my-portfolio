import { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { keyframes } from '@emotion/react';

import { COUNT_DURATION, INTRO_SEEN_KEY, LIFT_DURATION } from './intro-timing';
import { stretchUpSx } from '../../../utils/stretch-text';

/**
 * IntroLoader 컴포넌트
 * 첫 방문 때 잉크색 화면에서 0% → 100% 숫자가 올라간 뒤 화면이 위로 걷히며 사이트가 나타납니다.
 * 기다리기 싫은 방문자는 화면을 누르거나 아무 키나 눌러 바로 건너뛸 수 있습니다.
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
    let hasLifted = false;
    const startTime = performance.now();

    // 100% 가 되거나 방문자가 건너뛰면 화면을 걷어 올립니다. (한 번만)
    const lift = () => {
      if (hasLifted) return;
      hasLifted = true;
      cancelAnimationFrame(frameId);
      setPercent(100);
      setIsLifting(true);
      liftTimer = window.setTimeout(() => {
        try { window.localStorage.setItem(INTRO_SEEN_KEY, '1'); } catch { /* 저장 실패는 무시 */ }
        onDone?.();
      }, LIFT_DURATION);
    };

    const tick = (now) => {
      const progress = Math.min((now - startTime) / COUNT_DURATION, 1);
      // 처음엔 빠르고 끝에서 천천히 (easeOutCubic)
      setPercent(Math.round((1 - (1 - progress) ** 3) * 100));
      if (progress < 1) frameId = requestAnimationFrame(tick);
      else lift();
    };
    frameId = requestAnimationFrame(tick);

    window.addEventListener('pointerdown', lift);
    window.addEventListener('keydown', lift);
    return () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(liftTimer);
      window.removeEventListener('pointerdown', lift);
      window.removeEventListener('keydown', lift);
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
        <Box sx={{ mt: 1, color: 'rgba(244, 242, 238, 0.5)' }}>(Click to skip)</Box>
      </Box>
      <Box
        sx={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: { xs: '5rem', md: '9rem' },
          lineHeight: 0.85,
          fontVariantNumeric: 'tabular-nums',
          ...stretchUpSx({ lineHeight: 0.85 }),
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

/** 단어가 위로 빠지고(out) 아래에서 새 단어가 올라오는(in) 시간(ms) */
const WORD_SWAP_DURATION = 500;
/** 단어가 바뀌는 간격(ms) */
const WORD_SWAP_INTERVAL = 2300;

const wordRiseIn = keyframes`
  from { transform: translateY(100%); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
`;

/**
 * RotatingWord 컴포넌트
 * 몇 초마다 단어가 위로 사라지고 아래에서 다음 단어가 올라옵니다. (부모가 overflow: hidden 이어야 깔끔합니다)
 * '동작 줄이기' 설정이면 첫 단어에 멈춰 있습니다.
 *
 * Props:
 * @param {string[]} words - 번갈아 보여줄 단어 [Required]
 * @param {number} startDelay - 처음 바뀌기 시작할 때까지 기다릴 시간(ms) [Optional, 기본값: 0]
 *
 * Example usage:
 * <RotatingWord words={ ['BUILD', 'CODE', 'SHIP'] } startDelay={ 1200 } />
 */
export function RotatingWord({ words, startDelay = 0 }) {
  // 몇 번 바뀌었는지 — 단어 순서(index)는 다시 0 으로 돌아오므로 따로 셉니다.
  const [swapCount, setSwapCount] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (words.length < 2 || prefersReducedMotion) return undefined;

    let intervalId = 0;
    let swapTimer = 0;
    const swap = () => {
      setIsLeaving(true);
      swapTimer = window.setTimeout(() => {
        setSwapCount((count) => count + 1);
        setIsLeaving(false);
      }, WORD_SWAP_DURATION);
    };
    const startTimer = window.setTimeout(() => {
      intervalId = window.setInterval(swap, WORD_SWAP_INTERVAL);
    }, startDelay);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(swapTimer);
      window.clearInterval(intervalId);
    };
  }, [words, startDelay]);

  const index = swapCount % words.length;

  return (
    <Box
      // 단어가 바뀔 때마다 새로 그려서 올라오는 애니메이션을 다시 재생합니다. (첫 단어는 헤드라인과 함께 등장하므로 생략)
      key={ swapCount }
      component="span"
      sx={{
        display: 'inline-block',
        animation: swapCount === 0 ? 'none' : `${wordRiseIn} ${WORD_SWAP_DURATION}ms cubic-bezier(0.22, 0.8, 0.24, 1) both`,
        ...(isLeaving && {
          animation: 'none',
          transform: 'translateY(-100%)',
          opacity: 0,
          transition: `transform ${WORD_SWAP_DURATION}ms cubic-bezier(0.55, 0, 0.75, 0.2), opacity ${WORD_SWAP_DURATION}ms ease-in`,
        }),
      }}
    >
      { words[index] }
    </Box>
  );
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
