import { Fragment, useLayoutEffect, useRef } from 'react';
import { Box } from '@mui/material';
import { useMotionAllowed } from '../../../hooks/use-motion-allowed';
import { stretchUpSx } from '../../../utils/stretch-text';
import { STATEMENT } from '../hero/profile-data';
import {
  BrowserArt, CursorArt, LaptopArt, LayersArt, PenToolArt, PhoneArt, RollerArt, SwatchArt, ToggleArt, TypeCardArt, WireframeArt,
} from '../objects/object-art';

/** 화면에 고정된 채로 스크롤하는 길이 = 화면 높이 × 이 값 */
const PIN_RATIO = 5;

/**
 * ✏️ 장면 순서 (전체 진행률 0~1 기준)
 * 진행률은 섹션 윗변이 화면 아래에 닿을 때 0, 고정이 풀릴 때 1 입니다.
 * (섹션 윗변이 화면 맨 위에 닿는 시점 ≈ 1 / (1 + PIN_RATIO) ≈ 0.17)
 */
const TIMELINE = {
  introIn: [0.07, 0.16], // 짧은 문장이 나타남
  introOut: [0.22, 0.3], // 짧은 문장이 위로 빠짐
  bigIn: [0.24, 0.34], // 큰 문장이 아래에서 올라옴
  objects: [0.32, 0.72], // 사물이 지나가는 구간
  grayFade: [0.64, 0.72], // 회색 글자가 옅어짐
  rollers: [0.68, 0.9], // 롤러가 아래에서 위로 칠하며 지나감
  outroIn: [0.88, 0.94], // 마무리 문장이 나타남
};

/**
 * ✏️ 지나가는 사물 목록
 * - left: 가로 위치(%) · leftXs: 모바일 가로 위치(%, 없으면 left) · width: PC 너비(vw) · widthXs: 모바일 너비(vw)
 * - start: 사물 구간 안에서 출발하는 시점(0~1) · span: 화면을 다 지나가는 데 걸리는 길이
 *   (span 이 작을수록 빨리 지나갑니다 → 사물마다 속도가 달라 보이는 효과)
 * - rotate: [시작 각도, 끝 각도]
 */
const OBJECTS = [
  { id: 'wireframe', Art: WireframeArt, left: 6, width: 15, widthXs: 34, start: 0, span: 0.42, rotate: [-10, 6] },
  { id: 'phone', Art: PhoneArt, left: 34, width: 7, widthXs: 16, start: 0.05, span: 0.34, rotate: [16, -6] },
  { id: 'browser', Art: BrowserArt, left: 62, leftXs: 48, width: 20, widthXs: 46, start: 0.12, span: 0.48, rotate: [5, -4] },
  { id: 'swatch', Art: SwatchArt, left: 18, width: 12, widthXs: 28, start: 0.24, span: 0.42, rotate: [-8, 10] },
  { id: 'toggle', Art: ToggleArt, left: 82, leftXs: 62, width: 12, widthXs: 32, start: 0.32, span: 0.38, rotate: [-14, 8] },
  { id: 'layers', Art: LayersArt, left: 44, width: 12, widthXs: 30, start: 0.42, span: 0.46, rotate: [-6, 6] },
  { id: 'cursor', Art: CursorArt, left: 74, width: 7, widthXs: 16, start: 0.5, span: 0.36, rotate: [-12, 8] },
  { id: 'pen', Art: PenToolArt, left: 4, width: 11, widthXs: 26, start: 0.56, span: 0.4, rotate: [18, -4] },
  { id: 'type', Art: TypeCardArt, left: 54, width: 10, widthXs: 24, start: 0.62, span: 0.38, rotate: [-12, 6] },
  { id: 'laptop', Art: LaptopArt, left: 70, leftXs: 44, width: 18, widthXs: 44, start: 0.64, span: 0.36, rotate: [6, -3] },
];

/**
 * ✏️ 페인트 롤러 3개 — 왼쪽부터 조금씩 늦게 출발합니다.
 * left · width: 화면 너비 %(롤러끼리 조금 겹쳐야 칠한 자국 사이에 틈이 생기지 않습니다)
 * delay: 롤러 구간 안에서 늦게 출발하는 정도(0~1)
 */
const ROLLERS = [
  { id: 'left', left: -1, width: 35, delay: 0 },
  { id: 'middle', left: 32.5, width: 35, delay: 0.12 },
  { id: 'right', left: 66, width: 35, delay: 0.24 },
];
/** 롤러 그림의 세로 / 가로 비율 (RollerArt viewBox 300 × 400) */
const ROLLER_RATIO = 400 / 300;
/** 칠한 자국이 시작되는 위치 = 롤러 몸통 가운데 (viewBox y 45 / 400) */
const ROLLER_HEAD = 45 / 400;

/** 큰 문장의 줄 — 옅어지는(회색) 단어마다 순서 번호(softIndex)를 미리 붙여 둡니다 */
const LINES = (() => {
  let softCount = 0;
  return STATEMENT.lines.map((line) => ({
    ...line,
    words: line.words.map((word) => ({ ...word, softIndex: word.strong ? -1 : softCount++ })),
  }));
})();

/** 0~1 사이로 자릅니다 */
const clamp01 = (value) => Math.min(1, Math.max(0, value));
/** 진행률이 [from, to] 구간에서 어디쯤인지 0~1 로 */
const phase = (progress, [from, to]) => clamp01((progress - from) / (to - from));
/** 빠르게 시작해서 천천히 멈춤 */
const easeOutCubic = (t) => 1 - (1 - t) ** 3;

/** 큰 글자 — 검정 세리프(끝까지 남는 글자) */
const strongWordSx = {
  fontFamily: 'var(--font-serif)',
  fontStyle: 'italic',
  fontWeight: 400,
  color: 'var(--ink)',
  letterSpacing: '-0.01em',
};

/** 큰 글자 — 연한 회색 디스플레이(중간에 옅어지는 글자) */
const softWordSx = {
  display: 'inline-block',
  fontFamily: 'var(--font-display)',
  fontWeight: 800,
  fontSize: '0.62em',
  letterSpacing: '-0.03em',
  color: 'rgba(17, 17, 17, 0.2)',
  ...stretchUpSx(),
};

/** 짧은 문장 (처음 · 마무리) */
const smallLineSx = {
  m: 0,
  px: 3,
  textAlign: 'center',
  fontWeight: 600,
  fontSize: { xs: '1.05rem', md: '1.35rem' },
  lineHeight: 1.6,
  letterSpacing: '-0.02em',
  color: 'var(--ink)',
  wordBreak: 'keep-all',
};

/** 화면 가득 채우는 겹 */
const fillSx = { position: 'absolute', inset: 0 };

/**
 * StatementSection 컴포넌트
 * Hero 바로 다음 장면입니다. (참고: adcapsule.kr 인트로 다음 섹션)
 * 화면이 고정된 채로 스크롤하면 아래 순서로 흘러갑니다.
 * 1. 가운데에 짧은 문장이 나타났다가 위로 빠집니다.
 * 2. 세 줄로 엇갈린 큰 문장(검정 세리프 + 연한 회색 굵은 글자)이 아래에서 올라와 자리 잡습니다.
 * 3. 웹디자이너의 작업 도구들이 서로 다른 속도 · 각도로 문장 앞뒤를 지나 위로 날아갑니다.
 * 4. 페인트 롤러 3개가 아래에서 차례로 올라오며 화면을 종이색으로 칠해 문장을 덮습니다.
 * 5. 깨끗해진 화면에 마무리 문장이 나타나고, 다음 About 섹션으로 이어집니다.
 * '동작 줄이기' 설정이면 고정 · 움직임 없이 문장과 사물을 차례로 보여줍니다.
 *
 * Props: 없음 (문구는 profile-data.js 의 STATEMENT, 장면 순서는 위의 TIMELINE 에서 수정)
 *
 * Example usage:
 * <StatementSection />
 */
function StatementSection() {
  const isAnimated = useMotionAllowed();
  const sectionRef = useRef(null);
  const introRef = useRef(null);
  const bigRef = useRef(null);
  const softRefs = useRef([]);
  const objectRefs = useRef([]);
  const rollerRefs = useRef([]);
  const outroRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!isAnimated || !section) return undefined;

    let frameId = 0;
    const update = () => {
      frameId = 0;
      const viewport = window.innerHeight;
      const travelled = viewport - section.getBoundingClientRect().top;
      const progress = clamp01(travelled / section.offsetHeight);

      // 1. 짧은 문장: 나타났다가 위로 빠집니다.
      const introIn = phase(progress, TIMELINE.introIn);
      const introOut = phase(progress, TIMELINE.introOut);
      if (introRef.current) {
        introRef.current.style.opacity = String(introIn * (1 - introOut));
        introRef.current.style.transform = `translate3d(0, ${(1 - introIn) * 40 - easeOutCubic(introOut) * viewport * 0.4}px, 0)`;
      }

      // 2. 큰 문장: 화면 아래에서 올라와 가운데에 멈춥니다.
      const bigIn = easeOutCubic(phase(progress, TIMELINE.bigIn));
      if (bigRef.current) {
        bigRef.current.style.opacity = String(Math.min(1, bigIn * 1.6));
        bigRef.current.style.transform = `translate3d(0, ${(1 - bigIn) * viewport * 0.6}px, 0)`;
      }
      const softOpacity = 1 - phase(progress, TIMELINE.grayFade);
      softRefs.current.forEach((element) => { if (element) element.style.opacity = String(softOpacity); });

      // 3. 사물: 화면 아래 바깥 → 위로 완전히 빠져나갈 때까지
      const objectsPhase = phase(progress, TIMELINE.objects);
      OBJECTS.forEach((object, index) => {
        const element = objectRefs.current[index];
        if (!element) return;
        const t = clamp01((objectsPhase - object.start) / object.span);
        const distance = element.offsetTop + element.offsetHeight + 80;
        const angle = object.rotate[0] + (object.rotate[1] - object.rotate[0]) * t;
        element.style.transform = `translate3d(0, ${-distance * t}px, 0) rotate(${angle}deg)`;
      });

      // 4. 롤러: 화면 아래 바깥 → 위로 빠져나가며 지나간 자리를 칠합니다.
      const rollersPhase = phase(progress, TIMELINE.rollers);
      ROLLERS.forEach((roller, index) => {
        const element = rollerRefs.current[index];
        if (!element) return;
        const t = clamp01((rollersPhase - roller.delay) / (1 - ROLLERS.at(-1).delay));
        const distance = viewport + element.offsetHeight * 0.6;
        element.style.transform = `translate3d(0, ${-distance * t}px, 0)`;
      });

      // 5. 마무리 문장
      const outroIn = phase(progress, TIMELINE.outroIn);
      if (outroRef.current) {
        outroRef.current.style.opacity = String(outroIn);
        outroRef.current.style.transform = `translate3d(0, ${(1 - outroIn) * 24}px, 0)`;
      }
    };
    const requestUpdate = () => { if (!frameId) frameId = requestAnimationFrame(update); };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, [isAnimated]);

  const sentenceLabel = LINES.flatMap((line) => line.words.map((word) => word.text)).join(' ');

  const sentence = (
    // 세 줄 묶음의 너비만큼만 차지하고 가운데에 놓여서, 화면 크기와 상관없이 좌우 여백이 같습니다.
    <Box sx={{ display: 'flex', justifyContent: 'center', px: { xs: 3, sm: 5, md: '8vw' } }}>
      <Box
        component="p"
        aria-label={ `${sentenceLabel}.` }
        sx={{
          m: 0,
          width: 'max-content',
          maxWidth: '100%',
          fontSize: { xs: 'clamp(2rem, 9.5vw, 4.4rem)', md: 'clamp(3.8rem, 7.6vw, 10.5rem)' },
          lineHeight: 1.02,
          whiteSpace: 'nowrap',
        }}
      >
        { LINES.map((line, lineIndex) => (
          <Box
            // 문구 줄은 순서가 바뀌지 않습니다.
            // eslint-disable-next-line react/no-array-index-key
            key={ lineIndex }
            component="span"
            aria-hidden
            sx={{ display: 'block', pl: { xs: `${line.indent * 0.5}em`, md: `${line.indent}em` } }}
          >
            { line.words.map((word, wordIndex) => {
              const isLast = lineIndex === LINES.length - 1 && wordIndex === line.words.length - 1;
              return (
                <Fragment key={ word.text }>
                  { wordIndex > 0 && ' ' }
                  <Box
                    component="span"
                    ref={ word.strong ? undefined : (element) => { softRefs.current[word.softIndex] = element; } }
                    sx={ word.strong ? strongWordSx : softWordSx }
                  >
                    { word.text }
                  </Box>
                  { isLast && <Box component="span" sx={{ color: 'var(--signal)' }}>.</Box> }
                </Fragment>
              );
            }) }
          </Box>
        )) }
      </Box>
    </Box>
  );

  // '동작 줄이기': 고정 · 움직임 없이 차례로 보여줍니다.
  if (!isAnimated) {
    return (
      <Box component="section" aria-label="Ideas into screens that really work" sx={{ py: { xs: 4, md: 8 }, display: 'flex', flexDirection: 'column', gap: { xs: 5, md: 8 } }}>
        <Box component="p" sx={ smallLineSx }>{ STATEMENT.intro }</Box>
        { sentence }
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-end', gap: { xs: 2, md: 4 } }}>
          { OBJECTS.map(({ id, Art, width, widthXs, rotate }) => (
            <Box key={ id } sx={{ width: { xs: `${widthXs * 0.6}vw`, md: `${width * 0.6}vw` }, transform: `rotate(${rotate[1]}deg)` }}>
              <Art />
            </Box>
          )) }
        </Box>
        <Box component="p" sx={ smallLineSx }>{ STATEMENT.outro }</Box>
      </Box>
    );
  }

  return (
    <Box
      ref={ sectionRef }
      component="section"
      aria-label="Ideas into screens that really work"
      sx={{
        position: 'relative',
        // 콘텐츠 폭 밖까지 화면 끝에서 끝으로 펼칩니다.
        width: '100vw',
        left: 'calc(50% - 50vw)',
        height: `calc(100vh * ${1 + PIN_RATIO})`,
      }}
    >
      <Box sx={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', bgcolor: 'var(--paper)' }}>
        {/* 1. 짧은 문장 */}
        <Box sx={{ ...fillSx, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Box ref={ introRef } component="p" sx={{ ...smallLineSx, opacity: 0 }}>{ STATEMENT.intro }</Box>
        </Box>

        {/* 2. 큰 문장 */}
        <Box sx={{ ...fillSx, zIndex: 1, display: 'flex', alignItems: 'center' }}>
          <Box ref={ bigRef } sx={{ width: '100%', opacity: 0 }}>{ sentence }</Box>
        </Box>

        {/* 3. 사물: 화면 아래 바깥에서 출발합니다. 일부는 글자 뒤, 일부는 글자 앞으로 지나갑니다 */}
        { OBJECTS.map(({ id, Art, left, leftXs = left, width, widthXs, rotate }, index) => (
          <Box
            key={ id }
            ref={ (element) => { objectRefs.current[index] = element; } }
            sx={{
              position: 'absolute',
              // 기울어진 모서리가 미리 비치지 않도록 화면 아래에서 조금 더 떨어뜨려 둡니다.
              top: 'calc(100% + 8vw)',
              left: { xs: `${leftXs}%`, md: `${left}%` },
              zIndex: index % 3 === 0 ? 0 : 2,
              width: { xs: `${widthXs}vw`, md: `${width}vw` },
              transform: `rotate(${rotate[0]}deg)`,
              willChange: 'transform',
              filter: 'drop-shadow(0 18px 24px rgba(17, 17, 17, 0.12))',
            }}
          >
            <Art />
          </Box>
        )) }

        {/* 4. 페인트 롤러: 몸통 아래로 종이색 '칠한 자국'이 따라옵니다 */}
        { ROLLERS.map(({ id, left, width }, index) => (
          <Box
            key={ id }
            ref={ (element) => { rollerRefs.current[index] = element; } }
            aria-hidden
            sx={{
              position: 'absolute',
              top: '100%',
              left: `${left}vw`,
              zIndex: 3,
              width: `${width}vw`,
              height: `${width * ROLLER_RATIO}vw`,
              willChange: 'transform',
            }}
          >
            {/* 칠한 자국: 롤러 몸통 가운데부터 아래로 화면 높이보다 길게 */}
            <Box
              sx={{
                position: 'absolute',
                top: `${ROLLER_HEAD * 100}%`,
                // 롤러 너비 전체를 칠해야 옆 롤러 자국과 겹쳐 틈이 생기지 않습니다.
                left: 0,
                width: '100%',
                height: '220vh',
                bgcolor: 'var(--paper)',
                // 롤러 털 자국처럼 아주 옅은 세로 결
                backgroundImage: 'repeating-linear-gradient(90deg, rgba(17,17,17,0.018) 0 2px, transparent 2px 7px)',
              }}
            />
            <Box sx={{ position: 'relative', filter: 'drop-shadow(0 16px 22px rgba(17, 17, 17, 0.16))' }}>
              <RollerArt />
            </Box>
          </Box>
        )) }

        {/* 5. 마무리 문장 — 칠한 자국 위에 나타납니다 */}
        <Box sx={{ ...fillSx, zIndex: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
          <Box ref={ outroRef } component="p" sx={{ ...smallLineSx, opacity: 0 }}>{ STATEMENT.outro }</Box>
        </Box>
      </Box>
    </Box>
  );
}

export default StatementSection;
