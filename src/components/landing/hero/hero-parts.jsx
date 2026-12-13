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

/** 글자 하나가 나타나는 시간(ms) */
const LETTER_DURATION = 900;
/** 글자들이 나타나기 시작하는 시점이 흩어지는 범위(ms) — 이 안에서 글자마다 무작위로 시작합니다 */
const LETTER_SPREAD = 1000;
/** 바뀌는 단어가 머무는 시간(ms) */
const WORD_HOLD = 2600;
/** 단어의 글자가 흩어져 사라지는 시간(ms) */
const WORD_OUT = 650;

/** 투명 → 옅은 회색 → 잉크색으로 또렷해지는 글자 */
const letterIn = keyframes`
  0% { opacity: 0; }
  45% { opacity: 0.16; }
  100% { opacity: 1; }
`;

/** 글자가 흩어져 사라지는 효과 */
const letterOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

/** '동작 줄이기' 설정인지 */
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * 글자마다 무작위 지연 시간을 만듭니다.
 * @param {string} text
 * @param {number} spread - 최대 지연(ms)
 * @returns {number[]}
 */
const randomDelays = (text, spread) => Array.from(text, () => Math.random() * spread);

/**
 * ScatterText 컴포넌트
 * 글자가 무작위 순서로 하나씩, 옅은 회색에서 진한 잉크색으로 또렷해지며 나타납니다. (참고: 301lab.com 인트로)
 * 화면 읽기 프로그램용 글자는 부모의 aria-label 로 제공하고, 여기의 글자 조각은 aria-hidden 입니다.
 *
 * Props:
 * @param {string} text - 보여줄 글자 [Required]
 * @param {number} delay - 나타나기 시작할 때까지 기다릴 시간(ms) [Optional, 기본값: 0]
 *
 * Example usage:
 * <ScatterText text="DESIGN" delay={ 300 } />
 */
export function ScatterText({ text, delay = 0 }) {
  const [delays] = useState(() => randomDelays(text, LETTER_SPREAD));

  return (
    <Box component="span" aria-hidden sx={{ display: 'inline-block', whiteSpace: 'pre' }}>
      { Array.from(text).map((letter, index) => (
        <Box
          // 같은 글자가 여러 번 나올 수 있어 순서를 함께 씁니다.
          // eslint-disable-next-line react/no-array-index-key
          key={ `${letter}-${index}` }
          component="span"
          sx={{
            display: 'inline-block',
            animation: `${letterIn} ${LETTER_DURATION}ms ease-out ${delay + (delays[index] ?? 0)}ms both`,
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }}
        >
          { letter }
        </Box>
      )) }
    </Box>
  );
}

/**
 * ScatterRotatingWord 컴포넌트
 * 몇 초마다 단어의 글자가 무작위 순서로 흩어져 사라지고, 다음 단어의 글자가 다시 하나씩 나타납니다.
 * (참고: 301lab.com 인트로의 GROWTH → VALUE → FUTURES)
 * '동작 줄이기' 설정이면 첫 단어에 멈춰 있습니다.
 *
 * Props:
 * @param {string[]} words - 번갈아 보여줄 단어 [Required]
 * @param {number} startDelay - 첫 단어가 나타나기 시작할 시간(ms) [Optional, 기본값: 0]
 *
 * Example usage:
 * <ScatterRotatingWord words={ ['WEB', 'UI', 'UX'] } startDelay={ 400 } />
 */
export function ScatterRotatingWord({ words, startDelay = 0 }) {
  // 몇 번 바뀌었는지 — 단어 순서는 다시 0 으로 돌아오므로 따로 셉니다.
  const [swapCount, setSwapCount] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const word = words[swapCount % words.length];
  const [outDelays, setOutDelays] = useState(() => randomDelays(word, WORD_OUT * 0.6));

  useEffect(() => {
    if (words.length < 2 || prefersReducedMotion()) return undefined;

    let holdTimer = 0;
    let swapTimer = 0;
    // 처음엔 글자가 다 나타난 뒤부터 머무는 시간을 셉니다.
    const firstHold = swapCount === 0 ? startDelay + LETTER_SPREAD + LETTER_DURATION + WORD_HOLD : WORD_HOLD + LETTER_SPREAD;
    holdTimer = window.setTimeout(() => {
      setOutDelays(randomDelays(word, WORD_OUT * 0.6));
      setIsLeaving(true);
      swapTimer = window.setTimeout(() => {
        setIsLeaving(false);
        setSwapCount((count) => count + 1);
      }, WORD_OUT);
    }, firstHold);

    return () => {
      window.clearTimeout(holdTimer);
      window.clearTimeout(swapTimer);
    };
  }, [words, startDelay, swapCount, word]);

  if (isLeaving) {
    return (
      <Box component="span" aria-hidden sx={{ display: 'inline-block', whiteSpace: 'pre' }}>
        { Array.from(word).map((letter, index) => (
          <Box
            // eslint-disable-next-line react/no-array-index-key
            key={ `${letter}-${index}` }
            component="span"
            sx={{
              display: 'inline-block',
              animation: `${letterOut} ${WORD_OUT * 0.4}ms ease-in ${outDelays[index] ?? 0}ms both`,
            }}
          >
            { letter }
          </Box>
        )) }
      </Box>
    );
  }

  // 단어가 바뀔 때마다 새로 그려서(key) 글자가 다시 무작위로 나타나게 합니다.
  return <ScatterText key={ swapCount } text={ word } delay={ swapCount === 0 ? startDelay : 0 } />;
}
