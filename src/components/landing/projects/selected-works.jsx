import { useEffect, useRef, useState } from 'react';
import { Box, Skeleton, Typography } from '@mui/material';
import { keyframes } from '@emotion/react';
import { Link as RouterLink } from 'react-router-dom';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import SectionHeader from '../../ui/section-header';
import { useProjects } from '../../../hooks/use-projects';
import { getThumbnailSrc } from '../../../utils/thumbnail';
import { stretchUpSx } from '../../../utils/stretch-text';

/** 카드가 자리를 옮기는 시간(ms) · 움직임 곡선 */
const MOVE = '800ms cubic-bezier(0.22, 0.8, 0.24, 1)';
/** 이만큼(px) 이상 끌어야 다음 카드로 넘어갑니다 */
const DRAG_THRESHOLD = 40;
/** 옆 카드가 기우는 각도 · 뒤로 물러나는 거리(px) */
const SIDE_ANGLE = 40;
const SIDE_DEPTH = 280;
/** 카드 크기 (세로형 4:5) */
const CARD_WIDTH = { xs: '62vw', sm: '44vw', md: 'min(30vw, 400px)' };

/** 'More view +' 글자가 왼쪽으로 끝없이 흐름 (같은 글자를 두 벌 이어 붙여 절반만큼 이동) */
const marquee = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
`;

/** 작은 모노 글자 */
const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.75rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--graphite)',
};

const pad = (number) => String(number).padStart(2, '0');

/** tech_stack 이 배열이든 글자든 'React · Supabase' 형태로 */
const formatStack = (stack) => (Array.isArray(stack) ? stack.join(' · ') : stack ?? '');

/**
 * 가운데(active) 카드로부터 몇 칸 떨어져 있는지 — 양 끝이 이어진 원형으로 셉니다.
 * 예) 카드 3장, 가운데 0번: 1번 → +1(오른쪽), 2번 → -1(왼쪽)
 */
function circularOffset(index, active, count) {
  let offset = index - active;
  if (offset > count / 2) offset -= count;
  if (offset < -count / 2) offset += count;
  return offset;
}

/** 좌우 화살표 버튼 */
function ArrowButton({ direction, onClick }) {
  const isPrev = direction === 'prev';
  return (
    <Box
      component="button"
      type="button"
      onClick={ onClick }
      aria-label={ isPrev ? '이전 프로젝트' : '다음 프로젝트' }
      sx={{
        position: 'absolute',
        top: '50%',
        [isPrev ? 'left' : 'right']: { md: 40 },
        zIndex: 20,
        display: { xs: 'none', md: 'inline-flex' },
        alignItems: 'center',
        justifyContent: 'center',
        width: 72,
        height: 72,
        transform: 'translateY(-50%)',
        border: '1px solid var(--ink)',
        borderRadius: '50%',
        bgcolor: 'transparent',
        color: 'var(--ink)',
        cursor: 'pointer',
        transition: 'background-color 200ms ease, color 200ms ease',
        '&:hover, &:focus-visible': { bgcolor: 'var(--ink)', color: 'var(--paper)' },
        '&:focus-visible': { outline: '3px solid var(--signal)', outlineOffset: 3 },
      }}
    >
      { isPrev ? <ArrowBackRoundedIcon /> : <ArrowForwardRoundedIcon /> }
    </Box>
  );
}

/**
 * SelectedWorks 컴포넌트
 * Home 의 (04) Selected works 섹션입니다. (참고: yesoni.kr 메인의 PROJECTS)
 * - 큰 'PROJECTS' 제목 · 섹션이 보이면 ( ) 사이가 벌어지며 '01 / 03' 번호가 나타납니다.
 * - 3D 회전 캐러셀: 가운데 카드는 정면, 양옆 카드는 비스듬히 기울어 뒤로 물러납니다.
 *   프로젝트 카드 + 마지막 'All works' 카드가 원형으로 이어집니다.
 * - 넘기는 방법: 좌우 화살표 · 마우스나 손가락으로 끌기 · 키보드 ←→ · 옆 카드 누르기
 * - 가운데 카드를 누르면 상세 페이지(또는 전체 프로젝트)로 이동합니다.
 * - 아래: 가운데 카드의 이름 · 분류 · 기간 · 기술, 그 아래 흐르는 'More view +' (전체 프로젝트 링크)
 * '동작 줄이기' 설정이면 카드가 움직이는 애니메이션 없이 바로 바뀝니다.
 *
 * Props: 없음
 *
 * Example usage:
 * <SelectedWorks />
 */
function SelectedWorks() {
  const { projects, isLoading } = useProjects();
  const items = projects.length > 0 ? [...projects, { id: 'all-works', isAllWorks: true }] : [];
  const count = items.length;

  const [active, setActive] = useState(0);
  const [cardWidth, setCardWidth] = useState(0);
  const [isSeen, setIsSeen] = useState(false);
  const sectionRef = useRef(null);
  const measureRef = useRef(null);
  const dragRef = useRef({ startX: null, hasDragged: false });

  const current = items[active % Math.max(count, 1)];
  const go = (step) => { if (count > 0) setActive((index) => (index + step + count) % count); };

  // 섹션이 화면에 들어오면 ( ) 사이가 벌어지며 번호가 나타납니다.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsSeen(true);
        observer.disconnect();
      }
    }, { threshold: 0.3 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // 카드 너비를 재서 옆 카드 간격을 정합니다. (화면 크기가 바뀌면 다시)
  useEffect(() => {
    const element = measureRef.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(() => setCardWidth(element.offsetWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const spacing = cardWidth * (cardWidth < 300 ? 0.72 : 1.05);

  // 끌어서 넘기기 — 끈 뒤에는 카드 링크가 눌리지 않게 막습니다.
  const handlePointerDown = (event) => {
    if (event.target.closest('button')) return;
    dragRef.current = { startX: event.clientX, hasDragged: false };
  };
  const handlePointerUp = (event) => {
    const { startX } = dragRef.current;
    if (startX === null) return;
    const distance = event.clientX - startX;
    if (Math.abs(distance) > DRAG_THRESHOLD) {
      dragRef.current.hasDragged = true;
      go(distance < 0 ? 1 : -1);
    }
    dragRef.current.startX = null;
  };
  const handleCardClick = (event, index) => {
    if (dragRef.current.hasDragged) {
      event.preventDefault();
      dragRef.current.hasDragged = false;
      return;
    }
    // 옆 카드를 누르면 이동하지 않고 그 카드를 가운데로 데려옵니다.
    if (index !== active) {
      event.preventDefault();
      setActive(index);
    }
  };
  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); go(1); }
  };

  return (
    <Box ref={ sectionRef } component="section" id="works" aria-labelledby="works-title" sx={{ textAlign: 'center' }}>
      <Box sx={{ textAlign: 'left' }}>
        <SectionHeader index="04" label="Selected works" />
      </Box>

      <Typography
        id="works-title"
        component="h2"
        sx={{
          m: 0,
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          // 'PROJECTS' 여덟 글자가 화면 너비(좌우 여백 제외)에 꼭 맞는 크기
          fontSize: { xs: 'calc((100vw - 2rem) / 8.8)', md: 'clamp(3rem, calc((100vw - 6rem) / 8.8), 16rem)' },
          lineHeight: 0.9,
          letterSpacing: '-0.04em',
          ...stretchUpSx({ lineHeight: 0.9 }),
          transformOrigin: 'center bottom',
        }}
      >
        PROJECTS
      </Typography>

      {/* ( 01 / 03 ) — 섹션이 보이면 괄호 사이가 벌어집니다 */}
      <Box
        aria-hidden
        sx={{ mt: { xs: 2, md: 3 }, display: 'inline-flex', alignItems: 'center', fontFamily: 'var(--font-mono)', fontSize: { xs: '1rem', md: '1.1rem' }, color: 'var(--ink)' }}
      >
        <Box component="span" sx={{ fontSize: '2em', fontWeight: 300 }}>(</Box>
        <Box
          component="span"
          sx={{
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            width: isSeen && count > 0 ? '8ch' : 0,
            transition: 'width 700ms cubic-bezier(0.22, 0.8, 0.24, 1) 200ms',
            '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
          }}
        >
          { count > 0 ? `${pad(active + 1)} / ${pad(count)}` : '' }
        </Box>
        <Box component="span" sx={{ fontSize: '2em', fontWeight: 300 }}>)</Box>
      </Box>

      {/* 3D 캐러셀 */}
      <Box
        role="region"
        aria-roledescription="carousel"
        aria-label="프로젝트 — 좌우 방향키로 넘길 수 있어요"
        tabIndex={ 0 }
        onKeyDown={ handleKeyDown }
        onPointerDown={ handlePointerDown }
        onPointerUp={ handlePointerUp }
        onPointerLeave={ () => { dragRef.current.startX = null; } }
        sx={{
          position: 'relative',
          mt: { xs: 3, md: 4 },
          // 옆 카드가 화면 밖으로 나가도 가로 스크롤이 생기지 않게
          mx: { xs: -2, sm: -3, md: -5 },
          overflow: 'hidden',
          perspective: '1500px',
          touchAction: 'pan-y',
          userSelect: 'none',
          cursor: 'grab',
          '&:active': { cursor: 'grabbing' },
          '&:focus-visible': { outline: '3px solid var(--signal)', outlineOffset: -3 },
        }}
      >
        {/* 카드 크기를 재는 보이지 않는 자리 + 무대 높이(카드 높이 + 그림자가 잘리지 않을 위아래 여백) */}
        <Box ref={ measureRef } aria-hidden sx={{ width: CARD_WIDTH, aspectRatio: '4 / 5', mx: 'auto', my: { xs: 8, md: 9 }, visibility: 'hidden' }} />

        { isLoading && (
          <Skeleton
            variant="rectangular"
            sx={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', width: CARD_WIDTH, aspectRatio: '4 / 5', height: 'auto', borderRadius: '14px' }}
          />
        ) }

        { items.map((item, index) => {
          const offset = circularOffset(index, active, count);
          const distance = Math.abs(offset);
          const isActive = offset === 0;
          return (
            <Box
              key={ item.id }
              component={ RouterLink }
              to={ item.isAllWorks ? '/projects' : `/projects/${item.id}` }
              onClick={ (event) => handleCardClick(event, index) }
              draggable={ false }
              tabIndex={ isActive ? 0 : -1 }
              aria-hidden={ !isActive }
              aria-label={ item.isAllWorks ? '모든 프로젝트 보기' : `${item.title} 자세히 보기` }
              sx={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                zIndex: 10 - distance,
                width: CARD_WIDTH,
                aspectRatio: '4 / 5',
                overflow: 'hidden',
                borderRadius: '14px',
                bgcolor: item.isAllWorks ? 'var(--ink)' : 'var(--paper-deep)',
                color: 'var(--paper)',
                textDecoration: 'none',
                textAlign: 'left',
                boxShadow: '0 30px 60px rgba(17, 17, 17, 0.18)',
                opacity: distance > 1 ? 0 : 1,
                pointerEvents: distance > 1 ? 'none' : 'auto',
                transform: `translate(-50%, -50%) translateX(${offset * spacing}px) translateZ(${-distance * SIDE_DEPTH}px) rotateY(${-offset * SIDE_ANGLE}deg)`,
                transition: `transform ${MOVE}, opacity ${MOVE}`,
                '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                '&:focus-visible': { outline: '3px solid var(--signal)', outlineOffset: 4 },
              }}
            >
              { item.isAllWorks ? (
                <Box sx={{ height: '100%', p: { xs: 2, md: 3 }, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <Box sx={{ ...monoSx, color: 'rgba(244, 242, 238, 0.6)' }}>{ `(${pad(projects.length)} projects)` }</Box>
                  <Box>
                    <ArrowOutwardRoundedIcon sx={{ fontSize: { xs: 40, md: 56 } }} />
                    <Box
                      sx={{
                        fontFamily: 'var(--font-display)',
                        fontWeight: 800,
                        fontSize: { xs: '2rem', md: '2.8rem' },
                        lineHeight: 0.95,
                        letterSpacing: '-0.03em',
                        ...stretchUpSx({ lineHeight: 0.95, lines: 2 }),
                      }}
                    >
                      All
                      <br />
                      works
                    </Box>
                  </Box>
                </Box>
              ) : (
                <>
                  <Box
                    component="img"
                    src={ getThumbnailSrc(item.cover_url, 800) }
                    alt=""
                    draggable={ false }
                    loading={ distance === 0 ? 'eager' : 'lazy' }
                    sx={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', display: 'block', pointerEvents: 'none' }}
                  />
                  <Box aria-hidden sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(17,17,17,0.72), transparent 45%)' }} />
                  <Box sx={{ position: 'absolute', left: { xs: 14, md: 18 }, right: { xs: 14, md: 18 }, bottom: { xs: 12, md: 16 } }}>
                    <Box sx={{ fontWeight: 700, fontSize: { xs: '1.05rem', md: '1.3rem' }, letterSpacing: '-0.02em' }}>{ item.title }</Box>
                    <Box sx={{ mt: 0.25, fontSize: '0.78rem', opacity: 0.8 }}>{ [item.category, item.period].filter(Boolean).join(' · ') }</Box>
                  </Box>
                </>
              ) }
            </Box>
          );
        }) }

        { count > 1 && (
          <>
            <ArrowButton direction="prev" onClick={ () => go(-1) } />
            <ArrowButton direction="next" onClick={ () => go(1) } />
          </>
        ) }
      </Box>

      {/* 가운데 카드 정보 (화면 읽기 프로그램에 바뀐 카드를 알려줍니다) */}
      <Box aria-live="polite" sx={{ mt: { xs: 1, md: 2 }, minHeight: 64, px: 2 }}>
        { current && (
          <>
            <Typography component="h3" sx={{ m: 0, fontWeight: 800, fontSize: { xs: '1.3rem', md: '1.5rem' }, letterSpacing: '-0.02em' }}>
              { current.isAllWorks ? 'All works' : current.title }
            </Typography>
            <Typography sx={{ ...monoSx, mt: 0.75 }}>
              { current.isAllWorks
                ? '모든 프로젝트 보러 가기'
                : [current.category, current.period, formatStack(current.tech_stack)].filter(Boolean).join(' · ') }
            </Typography>
          </>
        ) }
      </Box>

      {/* 흐르는 'More view +' — 전체 프로젝트 페이지로 */}
      <Box
        component={ RouterLink }
        to="/projects"
        aria-label="모든 프로젝트 보기"
        sx={{
          display: 'block',
          mt: { xs: 3, md: 4 },
          mx: { xs: -2, sm: -3, md: -5 },
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          color: 'var(--ink)',
          textDecoration: 'none',
          fontWeight: 600,
          fontSize: { xs: '1.5rem', md: 'clamp(1.6rem, 3vw, 2.6rem)' },
          letterSpacing: '-0.02em',
          '&:hover > span, &:focus-visible > span': { animationPlayState: 'paused' },
          '&:focus-visible': { outline: '3px solid var(--signal)', outlineOffset: -3 },
        }}
      >
        <Box
          component="span"
          aria-hidden
          sx={{
            display: 'inline-flex',
            animation: `${marquee} 18s linear infinite`,
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }}
        >
          { Array.from({ length: 12 }, (_, index) => (
            <Box key={ index } component="span" sx={{ pr: '1.2em' }}>
              More view
              <Box component="span" sx={{ ml: '0.3em', fontWeight: 300, color: 'var(--signal)' }}>+</Box>
            </Box>
          )) }
        </Box>
      </Box>
    </Box>
  );
}

export default SelectedWorks;
