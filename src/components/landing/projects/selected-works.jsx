import { useEffect, useRef, useState } from 'react';
import { Box, Skeleton, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import SectionHeader from '../../ui/section-header';
import { useProjects } from '../../../hooks/use-projects';
import { getThumbnailSrc } from '../../../utils/thumbnail';
import { createFeaturedWorkRenderer } from './featured-work-gl';

/** 화면 고정 + 가로 이동 + WebGL 효과를 켤 조건 (좁은 화면 · '동작 줄이기'에서는 세로 목록) */
const PINNED_QUERY = '(min-width: 900px) and (prefers-reduced-motion: no-preference)';

/**
 * 스크롤 타임라인 (전체 길이 2.9)
 * 0   ~ 0.5 : 카드 이미지 현상
 * 0.6 ~ 2.6 : 카드 줄 가로 이동
 * 0   ~ 2.5 : 진행 막대 채우기
 * 2.6 ~ 2.9 : 진행 막대가 기울며 사라짐
 */
const TIMELINE = { total: 2.9, reveal: [0, 0.5], slide: [0.6, 2.6], bar: [0, 2.5], exit: [2.6, 2.9] };
/** 스크롤을 따라가는 부드러움 (0~1, 작을수록 천천히) */
const SMOOTHING = 0.12;
/** 진행 막대 눈금 개수 */
const TICK_COUNT = 29;
/** 마우스를 올렸을 때 / 뗐을 때 효과가 끝까지 바뀌는 시간(초) */
const HOVER_IN = 0.4;
const HOVER_OUT = 0.3;

/**
 * 세로형 카드 이미지 크기 — 고정된 한 화면(100vh) 안에 머리글 · 카드 글자 · 진행 막대와 함께 들어가도록
 * 화면 높이에서 그만큼을 뺀 높이를 쓰고, 너비는 높이의 0.68배(세로형)입니다.
 */
const CARD_HEIGHT = 'clamp(320px, calc(100vh - 340px), 680px)';
const CARD_WIDTH = `calc(${CARD_HEIGHT} * 0.68)`;

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const phase = (time, [start, end]) => clamp01((time - start) / (end - start));
const smoothstep = (edge0, edge1, value) => {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
const pad = (number) => String(number).padStart(2, '0');

/** 작은 모노 글자 */
const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.72rem',
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: 'var(--graphite)',
};

/** '#F4F2EE' → [0.957, 0.949, 0.933] */
function hexToRgb(hex) {
  const value = hex.trim().replace('#', '');
  const full = value.length === 3 ? value.split('').map((char) => char + char).join('') : value;
  return [0, 2, 4].map((offset) => parseInt(full.slice(offset, offset + 2), 16) / 255);
}

/**
 * 사이트 색 변수(--paper, --ink, --paper-deep)로 도트 매트릭스 색을 정합니다.
 * 밝은 테마는 '종이 위에 잉크로 찍은 점', 어두운 테마는 '어두운 화면에 켜진 점'처럼 보입니다.
 */
function readPalette() {
  const styles = getComputedStyle(document.documentElement);
  const paper = hexToRgb(styles.getPropertyValue('--paper') || '#F4F2EE');
  const ink = hexToRgb(styles.getPropertyValue('--ink') || '#111111');
  const paperDeep = hexToRgb(styles.getPropertyValue('--paper-deep') || '#EBE8E2');
  const isLightPaper = paper[0] * 0.299 + paper[1] * 0.587 + paper[2] * 0.114 > 0.5;

  return isLightPaper
    ? { fieldBg: paper, dotOff: ink, dotOn: paperDeep }
    : { fieldBg: paper, dotOff: paperDeep, dotOn: ink.map((channel, index) => paper[index] + (channel - paper[index]) * 0.86) };
}

/**
 * CardMeta 컴포넌트
 * 카드 이미지 위의 한 줄 — 왼쪽: 순서, 오른쪽: 분류 · 기간
 *
 * Props:
 * @param {object} project - 프로젝트 데이터 [Required]
 * @param {number} index - 순서 (0부터) [Required]
 *
 * Example usage:
 * <CardMeta project={ project } index={ 0 } />
 */
function CardMeta({ project, index }) {
  return (
    <Box sx={{ ...monoSx, display: 'flex', justifyContent: 'space-between', gap: 2, mb: 1.5 }}>
      <span>{ `(${pad(index + 1)})` }</span>
      <span>{ [project.category, project.period].filter(Boolean).join(' · ') }</span>
    </Box>
  );
}

/**
 * CardTitle 컴포넌트
 * 카드 이미지 아래의 프로젝트 이름 + 화살표 (카드에 마우스를 올리면 화살표가 돌아갑니다)
 *
 * Props:
 * @param {string} title - 프로젝트 이름 [Required]
 *
 * Example usage:
 * <CardTitle title="PACE" />
 */
function CardTitle({ title }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, mt: 1.5 }}>
      <Typography
        component="h3"
        sx={{ m: 0, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: { xs: '1.4rem', md: '1.6rem' }, lineHeight: 1.1, letterSpacing: '-0.03em', color: 'var(--ink)' }}
      >
        { title }
      </Typography>
      <ArrowOutwardRoundedIcon className="work-arrow" sx={{ flexShrink: 0, fontSize: 26, color: 'var(--ink)', transition: 'transform 300ms ease, color 200ms ease' }} />
    </Box>
  );
}

/**
 * ScrollProcess 컴포넌트
 * 화면 아래 가운데의 진행 막대입니다. 테두리 상자가 차오르고, 1px 눈금들이 앞에서부터 사라집니다.
 * 값은 매 프레임 직접 DOM 에 쓰기 때문에 ref 로 요소를 넘겨받습니다.
 *
 * Props:
 * @param {object} rootRef - 기울이며 사라지게 할 바깥 요소 ref [Required]
 * @param {object} barRef - 차오르는 상자 ref [Required]
 * @param {object} tickRefs - 눈금 요소 배열 ref [Required]
 *
 * Example usage:
 * <ScrollProcess rootRef={ rootRef } barRef={ barRef } tickRefs={ tickRefs } />
 */
function ScrollProcess({ rootRef, barRef, tickRefs }) {
  return (
    <Box aria-hidden sx={{ position: 'absolute', bottom: 28, left: '50%', transform: 'translateX(-50%)', zIndex: 3 }}>
      <Box ref={ rootRef } sx={{ position: 'relative', display: 'flex', width: 253, height: 16, transformOrigin: 'top left' }}>
        <Box ref={ barRef } sx={{ position: 'relative', zIndex: 2, width: 0, height: 16, border: '1px solid var(--ink)', boxSizing: 'border-box', bgcolor: 'var(--paper)' }} />
        { Array.from({ length: TICK_COUNT }, (_, index) => (
          <Box
            // 눈금은 순서가 바뀌지 않는 고정 목록입니다.
            // eslint-disable-next-line react/no-array-index-key
            key={ index }
            ref={ (element) => { tickRefs.current[index] = element; } }
            sx={{ position: 'absolute', top: 0, left: index * 9, width: '1px', height: 16, bgcolor: 'var(--ink)', zIndex: 1 }}
          />
        )) }
      </Box>
    </Box>
  );
}

/**
 * PinnedWorks 컴포넌트 (PC)
 * 섹션이 화면에 고정된 채로 스크롤하면
 * ① 도트 매트릭스였던 카드 이미지가 위에서부터 현상되고 ② 카드 줄이 왼쪽으로 이동하며
 * ③ 끝에서 진행 막대가 기울며 사라집니다.
 * 카드에 마우스를 올리면 이미지가 가운데부터 모자이크로 바뀌고, 정가운데에 PC 화면 캡처가 펼쳐집니다.
 *
 * Props:
 * @param {Array<object>} projects - 프로젝트 목록 [Required]
 * @param {boolean} isLoading - 불러오는 중 여부 [Required]
 *
 * Example usage:
 * <PinnedWorks projects={ projects } isLoading={ false } />
 */
function PinnedWorks({ projects, isLoading }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const trackRef = useRef(null);
  const imageSlotRefs = useRef({});
  const processRef = useRef(null);
  const barRef = useRef(null);
  const tickRefs = useRef([]);
  const hoverTargets = useRef({});
  const [sectionHeight, setSectionHeight] = useState(null);
  // WebGL 로 그릴 준비가 된 카드 — 준비 전 · 실패 시에는 일반 이미지를 보여줍니다.
  const [glReadyKeys, setGlReadyKeys] = useState(() => new Set());

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!section || !track || !canvas) return undefined;

    const renderer = createFeaturedWorkRenderer(canvas);
    const hoverValues = {};

    // 시스템 다크모드가 바뀌면 도트 색도 따라 바꿉니다.
    const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
    const applyPalette = () => renderer?.setPalette(readPalette());
    applyPalette();
    colorScheme.addEventListener('change', applyPalette);

    projects.forEach((project, index) => {
      const key = String(project.id);
      const slot = imageSlotRefs.current[key];
      if (!renderer || !slot) return;
      renderer.setCard(key, slot, getThumbnailSrc(project.cover_url, 800), index + 1, {
        onReady: () => setGlReadyKeys((keys) => new Set(keys).add(key)),
      });
    });

    let distance = 0;
    let scrollLength = 0;
    const measure = () => {
      distance = Math.max(0, track.scrollWidth - window.innerWidth);
      // 가로 이동은 타임라인의 2/2.9 구간이므로, 그만큼 스크롤 길이를 늘립니다. (최소 화면 1.2배)
      const slideShare = (TIMELINE.slide[1] - TIMELINE.slide[0]) / TIMELINE.total;
      scrollLength = Math.max(distance / slideShare, window.innerHeight * 1.2);
      setSectionHeight(scrollLength + window.innerHeight);
      renderer?.resize();
    };

    let current = 0;
    let frameId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const tick = (now) => {
      frameId = requestAnimationFrame(tick);
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const rect = section.getBoundingClientRect();
      if (rect.bottom < -50 || rect.top > window.innerHeight + 50) return; // 화면 밖이면 쉼

      const target = scrollLength > 0 ? clamp01(-rect.top / scrollLength) : 0;
      current += (target - current) * SMOOTHING;
      if (Math.abs(target - current) < 0.0001) current = target;

      const time = current * TIMELINE.total;
      const reveal = phase(time, TIMELINE.reveal);
      const slide = phase(time, TIMELINE.slide);
      const bar = phase(time, TIMELINE.bar);
      const exit = phase(time, TIMELINE.exit);

      track.style.transform = `translate3d(${(-slide * distance).toFixed(2)}px, 0, 0)`;
      if (barRef.current) barRef.current.style.width = `${bar * 100}%`;
      if (processRef.current) {
        processRef.current.style.transform = `rotate(${exit * 6}deg)`;
        processRef.current.style.opacity = String(1 - exit);
      }
      const front = Math.max(0, 1.2 * current - 0.04);
      tickRefs.current.forEach((element, index) => {
        if (element) element.style.opacity = String(smoothstep(0.02, 0.1, (index + 1) / (TICK_COUNT - 1) - front));
      });

      // 마우스 올림 정도를 목표값(0 또는 1)으로 일정한 속도로 옮깁니다.
      Object.keys(hoverTargets.current).forEach((key) => {
        const goal = hoverTargets.current[key] ? 1 : 0;
        const value = hoverValues[key] ?? 0;
        const step = delta / (goal > value ? HOVER_IN : HOVER_OUT);
        hoverValues[key] = goal > value ? Math.min(goal, value + step) : Math.max(goal, value - step);
      });

      renderer?.render((now - startTime) / 1000, reveal, (key) => hoverValues[key] ?? 0);
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(track);
    window.addEventListener('resize', measure);
    measure();
    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', measure);
      colorScheme.removeEventListener('change', applyPalette);
      renderer?.destroy();
      track.style.transform = '';
      setGlReadyKeys(new Set());
    };
  }, [projects]);

  const setHover = (key, isHovered) => () => { hoverTargets.current[key] = isHovered; };

  const cardSize = { width: CARD_WIDTH, flex: '0 0 auto' };

  return (
    <Box
      component="section"
      id="works"
      aria-label="Selected works"
      ref={ sectionRef }
      sx={{
        position: 'relative',
        // 카드 줄이 화면 양 끝까지 지나가도록 — 부모 Stack 이 margin 을 덮어쓰므로 left 로 옮깁니다.
        width: '100vw',
        left: 'calc(50% - 50vw)',
        height: sectionHeight ? `${sectionHeight}px` : '200vh',
      }}
    >
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          // 상단 메뉴 아래로 여백을 두고 시작합니다.
          pt: 'calc(var(--nav-height) + 32px)',
        }}
      >
        <Box component="canvas" ref={ canvasRef } aria-hidden sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 1, pointerEvents: 'none' }} />

        {/* 다른 섹션과 같은 머리글 — '(04) — SELECTED WORKS' + 가로줄 */}
        <Box sx={{ position: 'relative', zIndex: 3, width: '100%', maxWidth: 'var(--content-max)', mx: 'auto', px: 5, '& > div': { mb: 0 } }}>
          <SectionHeader index="04" label="Selected works" />
        </Box>

        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', pb: '56px' }}>
          <Box
            component="ol"
            ref={ trackRef }
            sx={{
              position: 'relative',
              zIndex: 2,
              m: 0,
              listStyle: 'none',
              display: 'flex',
              alignItems: 'stretch',
              width: 'max-content',
              gap: 'max(3vw, 32px)',
              // 첫 카드가 화면 가운데에서 시작해 왼쪽으로 지나가도록
              pl: `calc(50vw - ${CARD_WIDTH} / 2)`,
              pr: 5,
              willChange: 'transform',
            }}
          >
            { isLoading && [0, 1].map((key) => (
              <li key={ key }><Skeleton variant="rectangular" sx={{ ...cardSize, height: CARD_HEIGHT }} /></li>
            )) }

            { projects.map((project, index) => {
              const key = String(project.id);
              return (
                <li key={ key }>
                  <Box
                    component={ RouterLink }
                    to={ `/projects/${project.id}` }
                    onMouseEnter={ setHover(key, true) }
                    onMouseLeave={ setHover(key, false) }
                    onFocus={ setHover(key, true) }
                    onBlur={ setHover(key, false) }
                    sx={{
                      ...cardSize,
                      display: 'block',
                      color: 'var(--ink)',
                      '&:hover': { color: 'var(--ink)', textDecoration: 'none' },
                      '&:hover .work-arrow': { color: 'var(--signal)', transform: 'rotate(45deg)' },
                      '&:hover .work-preview, &:focus-visible .work-preview': { transform: 'translate(-50%, -50%) scaleY(1)' },
                      '&:focus-visible': { outline: '2px solid var(--signal)', outlineOffset: 4 },
                    }}
                  >
                    <CardMeta project={ project } index={ index } />

                    {/* 이미지 자리 — WebGL 캔버스가 이 위치에 맞춰 그립니다 */}
                    <Box ref={ (element) => { imageSlotRefs.current[key] = element; } } sx={{ position: 'relative', width: '100%', height: CARD_HEIGHT }}>
                      <Box
                        component="img"
                        src={ getThumbnailSrc(project.cover_url, 800) }
                        alt={ project.title }
                        sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', opacity: glReadyKeys.has(key) ? 0 : 1 }}
                      />
                      {/* 마우스를 올리면 정가운데에 PC 화면 캡처가 위아래로 펼쳐집니다 */}
                      <Box
                        component="img"
                        className="work-preview"
                        src={ getThumbnailSrc(project.thumbnail_url, 600) }
                        alt=""
                        aria-hidden
                        loading="lazy"
                        sx={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          zIndex: 3,
                          width: 'min(70%, 340px)',
                          aspectRatio: '4 / 3',
                          objectFit: 'cover',
                          display: 'block',
                          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.25)',
                          transform: 'translate(-50%, -50%) scaleY(0)',
                          transition: 'transform 300ms cubic-bezier(0.22, 0.8, 0.24, 1)',
                          pointerEvents: 'none',
                        }}
                      />
                    </Box>

                    <CardTitle title={ project.title } />
                  </Box>
                </li>
              );
            }) }

            { !isLoading && projects.length > 0 && (
              <li style={{ display: 'flex' }}>
                <Box
                  component={ RouterLink }
                  to="/projects"
                  sx={{
                    ...cardSize,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    p: 3,
                    border: '1px solid var(--ink)',
                    color: 'var(--ink)',
                    transition: 'background-color 250ms ease, color 250ms ease',
                    '&:hover': { bgcolor: 'var(--ink)', color: 'var(--paper)', textDecoration: 'none' },
                    '&:hover svg': { transform: 'rotate(45deg)' },
                  }}
                >
                  <Box sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                    { `${pad(projects.length)} projects` }
                  </Box>
                  <Box>
                    <ArrowOutwardRoundedIcon sx={{ fontSize: 48, transition: 'transform 300ms ease' }} />
                    <Typography sx={{ mt: 1, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '2rem', lineHeight: 1, letterSpacing: '-0.03em' }}>
                      All works
                    </Typography>
                  </Box>
                </Box>
              </li>
            ) }
          </Box>
        </Box>

        <ScrollProcess rootRef={ processRef } barRef={ barRef } tickRefs={ tickRefs } />
      </Box>
    </Box>
  );
}

/**
 * StackedWorks 컴포넌트 (모바일 · '동작 줄이기')
 * 가로형 썸네일 카드를 세로로 쌓아 보여줍니다.
 *
 * Props:
 * @param {Array<object>} projects - 프로젝트 목록 [Required]
 * @param {boolean} isLoading - 불러오는 중 여부 [Required]
 *
 * Example usage:
 * <StackedWorks projects={ projects } isLoading={ false } />
 */
function StackedWorks({ projects, isLoading }) {
  return (
    <Box component="section" id="works" aria-label="Selected works">
      <SectionHeader index="04" label="Selected works" />
      <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
        { isLoading && [0, 1].map((key) => (
          <li key={ key }><Skeleton variant="rectangular" sx={{ width: '100%', aspectRatio: '4 / 3' }} /></li>
        )) }
        { projects.map((project, index) => (
          <li key={ project.id }>
            <Box
              component={ RouterLink }
              to={ `/projects/${project.id}` }
              sx={{ display: 'block', color: 'var(--ink)', '&:hover': { color: 'var(--ink)', textDecoration: 'none' } }}
            >
              <CardMeta project={ project } index={ index } />
              <Box component="img" src={ getThumbnailSrc(project.thumbnail_url, 800) } alt={ project.title } loading="lazy" sx={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', display: 'block' }} />
              <CardTitle title={ project.title } />
            </Box>
          </li>
        )) }
        { !isLoading && projects.length > 0 && (
          <li>
            <Box
              component={ RouterLink }
              to="/projects"
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 2.5, borderTop: '1px solid var(--ink)', borderBottom: '1px solid var(--ink)', color: 'var(--ink)', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.4rem', '&:hover': { color: 'var(--ink)', textDecoration: 'none' } }}
            >
              All works
              <ArrowOutwardRoundedIcon />
            </Box>
          </li>
        ) }
      </Box>
    </Box>
  );
}

/**
 * SelectedWorks 컴포넌트
 * Home 의 (04) Selected works 섹션입니다.
 * - PC: 화면 고정 + 스크롤에 따라 카드 현상 → 가로 이동 (PinnedWorks)
 * - 모바일 · '동작 줄이기': 세로 목록 (StackedWorks)
 *
 * Props: 없음
 *
 * Example usage:
 * <SelectedWorks />
 */
function SelectedWorks() {
  const { projects, isLoading } = useProjects();
  const [isPinned, setIsPinned] = useState(() => window.matchMedia(PINNED_QUERY).matches);

  useEffect(() => {
    const media = window.matchMedia(PINNED_QUERY);
    const handleChange = () => setIsPinned(media.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  return isPinned
    ? <PinnedWorks projects={ projects } isLoading={ isLoading } />
    : <StackedWorks projects={ projects } isLoading={ isLoading } />;
}

export default SelectedWorks;
