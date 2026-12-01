import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Box, IconButton, Stack, useMediaQuery } from '@mui/material';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import ProjectCard from './project-card';

/** 카드 너비 비율: 태블릿·데스크톱은 양옆 카드가 살짝 보이도록 54%, 모바일은 82% */
const SLIDE_RATIO_WIDE = 0.54;
const SLIDE_RATIO_MOBILE = 0.82;
/** 카드 사이 간격(px) */
const GAP_WIDE = 24;
const GAP_MOBILE = 12;
/** 카드 너비의 이 비율 이상 끌면 다음 카드로 넘어갑니다. */
const SWIPE_DISTANCE_RATIO = 0.18;
/** 빠르게 튕기면(px/ms) 짧게 끌어도 넘어갑니다. */
const FLICK_VELOCITY = 0.45;
/** 이만큼(px) 움직여야 드래그 방향(가로/세로)을 판단합니다. */
const DRAG_LOCK_DISTANCE = 8;
/** 첫/마지막 카드에서 바깥으로 끌 때 저항 */
const EDGE_RESISTANCE = 0.35;

/** 상세 페이지에 다녀와도 보던 카드에서 다시 시작하도록 기억합니다. */
let rememberedIndex = 0;

/** 좌우 화살표 버튼 스타일 */
const arrowButtonSx = {
  width: 44,
  height: 44,
  bgcolor: 'var(--cute-card)',
  color: 'var(--cute-ink)',
  border: '1.5px solid var(--cute-border)',
  boxShadow: 'var(--cute-shadow)',
  transition: 'transform 120ms ease, background-color 200ms ease',
  '&:hover': { bgcolor: 'var(--cute-soft)' },
  '&:active': { transform: 'scale(0.9)' },
  '&.Mui-disabled': { opacity: 0.35, bgcolor: 'var(--cute-card)' },
};

/**
 * ProjectCarousel 컴포넌트
 * 프로젝트 카드를 가로 슬라이드로 보여줍니다.
 * - 데스크톱/태블릿: 가운데 메인 카드 + 양옆 카드 일부 미리보기, 양옆 화살표
 * - 모바일: 카드 1장, 아래쪽 화살표
 * - 마우스 드래그 · 터치 스와이프 · 키보드 ←/→ · 하단 점(인디케이터)으로 이동
 *
 * Props:
 * @param {Array<object>} projects - 프로젝트 목록 (1개 이상) [Required]
 *
 * Example usage:
 * <ProjectCarousel projects={ projects } />
 */
function ProjectCarousel({ projects }) {
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('sm'));
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);

  const lastIndex = projects.length - 1;
  const [viewportWidth, setViewportWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(() => Math.min(rememberedIndex, lastIndex));
  const [isDragging, setIsDragging] = useState(false);

  // 화면 크기가 바뀌면 카드 크기를 다시 계산합니다. (그리기 전에 측정해 깜빡임 방지)
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;

    setViewportWidth(viewport.clientWidth);
    const observer = new ResizeObserver(([entry]) => setViewportWidth(entry.contentRect.width));
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    rememberedIndex = activeIndex;
  }, [activeIndex]);

  const slideWidth = viewportWidth * (isMobile ? SLIDE_RATIO_MOBILE : SLIDE_RATIO_WIDE);
  const gap = isMobile ? GAP_MOBILE : GAP_WIDE;
  const step = slideWidth + gap;
  const trackOffset = (viewportWidth - slideWidth) / 2 - activeIndex * step;

  const goTo = useCallback(
    (index) => setActiveIndex(Math.max(0, Math.min(lastIndex, index))),
    [lastIndex],
  );

  /* ---------- 드래그 / 스와이프 ---------- */
  // 드래그 중에는 React 상태 대신 DOM 스타일을 직접 바꿔 매 프레임 리렌더링을 피합니다.

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    suppressClickRef.current = false;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startTime: performance.now(),
      axis: null,
      deltaX: 0,
    };
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;

    // 처음 움직인 방향으로 가로 드래그인지 세로 스크롤인지 결정합니다.
    if (!drag.axis) {
      if (Math.abs(deltaX) < DRAG_LOCK_DISTANCE && Math.abs(deltaY) < DRAG_LOCK_DISTANCE) return;
      drag.axis = Math.abs(deltaX) > Math.abs(deltaY) ? 'x' : 'y';
      if (drag.axis === 'x') {
        viewportRef.current.setPointerCapture(event.pointerId);
        trackRef.current.style.transition = 'none';
        setIsDragging(true);
      }
    }
    if (drag.axis !== 'x') return;

    const isPullingPastEdge = (activeIndex === 0 && deltaX > 0) || (activeIndex === lastIndex && deltaX < 0);
    drag.deltaX = isPullingPastEdge ? deltaX * EDGE_RESISTANCE : deltaX;
    trackRef.current.style.transform = `translate3d(${trackOffset + drag.deltaX}px, 0, 0)`;
  };

  const handlePointerEnd = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (drag.axis !== 'x') return;

    // 드래그 직후 손을 뗄 때 카드 안 버튼이 눌리지 않도록 막습니다.
    suppressClickRef.current = true;
    setIsDragging(false);

    const track = trackRef.current;
    track.style.transition = '';

    const velocity = drag.deltaX / Math.max(performance.now() - drag.startTime, 1);
    const threshold = step * SWIPE_DISTANCE_RATIO;
    let nextIndex = activeIndex;
    if (drag.deltaX < -threshold || velocity < -FLICK_VELOCITY) nextIndex += 1;
    else if (drag.deltaX > threshold || velocity > FLICK_VELOCITY) nextIndex -= 1;
    nextIndex = Math.max(0, Math.min(lastIndex, nextIndex));

    if (nextIndex === activeIndex) {
      // 같은 카드면 React 가 transform 을 다시 쓰지 않으므로 직접 제자리로 되돌립니다.
      track.style.transform = `translate3d(${trackOffset}px, 0, 0)`;
    } else {
      goTo(nextIndex);
    }
  };

  const handleClickCapture = (event) => {
    if (!suppressClickRef.current) return;
    suppressClickRef.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(activeIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(activeIndex + 1);
    }
  };

  const hasMultiple = projects.length > 1;
  const prevButton = (
    <IconButton
      aria-label="이전 프로젝트"
      onClick={ () => goTo(activeIndex - 1) }
      disabled={ activeIndex === 0 }
      sx={ arrowButtonSx }
    >
      <ChevronLeftRoundedIcon />
    </IconButton>
  );
  const nextButton = (
    <IconButton
      aria-label="다음 프로젝트"
      onClick={ () => goTo(activeIndex + 1) }
      disabled={ activeIndex === lastIndex }
      sx={ arrowButtonSx }
    >
      <ChevronRightRoundedIcon />
    </IconButton>
  );

  return (
    <Box
      component="section"
      aria-roledescription="carousel"
      aria-label="프로젝트 목록"
      sx={{ position: 'relative', width: '100%' }}
    >
      {/* 슬라이드 영역 */}
      <Box
        ref={ viewportRef }
        tabIndex={ 0 }
        onKeyDown={ handleKeyDown }
        onPointerDown={ handlePointerDown }
        onPointerMove={ handlePointerMove }
        onPointerUp={ handlePointerEnd }
        onPointerCancel={ handlePointerEnd }
        onClickCapture={ handleClickCapture }
        onDragStart={ (event) => event.preventDefault() }
        sx={{
          overflow: 'hidden',
          py: 2,
          touchAction: 'pan-y',
          cursor: hasMultiple ? (isDragging ? 'grabbing' : 'grab') : 'default',
          userSelect: isDragging ? 'none' : 'auto',
          borderRadius: '24px',
          outline: 'none',
          '&:focus-visible': { boxShadow: '0 0 0 3px var(--cute-accent)' },
          '& a, & img': { WebkitUserDrag: 'none' },
        }}
      >
        <Box
          ref={ trackRef }
          sx={{
            display: 'flex',
            alignItems: 'stretch',
            gap: `${gap}px`,
            willChange: 'transform',
            transition: 'transform 450ms cubic-bezier(0.22, 0.8, 0.24, 1)',
            '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
          }}
          style={{ transform: `translate3d(${trackOffset}px, 0, 0)` }}
        >
          { projects.map((project, index) => {
            const isActive = index === activeIndex;
            return (
              <Box
                key={ project.id }
                role="group"
                aria-roledescription="slide"
                aria-label={ `${index + 1} / ${projects.length}: ${project.title}` }
                aria-hidden={ !isActive }
                onClick={ isActive ? undefined : () => goTo(index) }
                sx={{
                  flex: '0 0 auto',
                  width: `${slideWidth}px`,
                  transform: isActive ? 'scale(1)' : 'scale(0.9)',
                  opacity: isActive ? 1 : 0.5,
                  cursor: isActive ? 'inherit' : 'pointer',
                  transition: 'transform 450ms ease, opacity 450ms ease',
                  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                }}
              >
                {/* 옆 카드는 클릭 시 가운데로 이동만 하고, 안의 버튼은 동작하지 않도록 inert 처리 */}
                <Box inert={ !isActive } sx={{ height: '100%' }}>
                  <ProjectCard
                    project={ project }
                    isActive={ isActive }
                    isPriority={ Math.abs(index - activeIndex) <= 1 }
                  />
                </Box>
              </Box>
            );
          }) }
        </Box>
      </Box>

      {/* 태블릿·데스크톱: 양옆 화살표 */}
      { hasMultiple && !isMobile && (
        <>
          <Box sx={{ position: 'absolute', top: '50%', left: 0, transform: 'translate(-30%, -50%)' }}>
            { prevButton }
          </Box>
          <Box sx={{ position: 'absolute', top: '50%', right: 0, transform: 'translate(30%, -50%)' }}>
            { nextButton }
          </Box>
        </>
      ) }

      {/* 하단: (모바일 화살표) + 점 인디케이터 */}
      { hasMultiple && (
        <Stack direction="row" spacing={ 2 } sx={{ justifyContent: 'center', alignItems: 'center', mt: 1 }}>
          { isMobile && prevButton }
          <Stack direction="row" spacing={ 1 } role="tablist" aria-label="프로젝트 선택">
            { projects.map((project, index) => (
              <Box
                key={ project.id }
                component="button"
                type="button"
                role="tab"
                aria-selected={ index === activeIndex }
                aria-label={ `${index + 1}번째 프로젝트: ${project.title}` }
                onClick={ () => goTo(index) }
                sx={{
                  width: index === activeIndex ? 28 : 10,
                  height: 10,
                  p: 0,
                  border: 0,
                  borderRadius: 999,
                  cursor: 'pointer',
                  bgcolor: index === activeIndex ? 'var(--cute-accent)' : 'var(--cute-border)',
                  transition: 'width 300ms ease, background-color 300ms ease',
                }}
              />
            )) }
          </Stack>
          { isMobile && nextButton }
        </Stack>
      ) }

      {/* 화면 낭독기용: 현재 카드 안내 */}
      <Box
        aria-live="polite"
        sx={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}
      >
        { `${activeIndex + 1} / ${projects.length}: ${projects[activeIndex]?.title ?? ''}` }
      </Box>
    </Box>
  );
}

export default ProjectCarousel;
