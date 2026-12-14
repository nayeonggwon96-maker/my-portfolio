import { useLayoutEffect, useRef, useState } from 'react';
import { Avatar, Box, Typography, useMediaQuery } from '@mui/material';
import { keyframes } from '@emotion/react';
import { getPublicAsset } from './about-me-data';
import { useMotionAllowed } from '../../hooks/use-motion-allowed';

/** 화면 고정 구간 길이 (화면 높이의 몇 배만큼 더 스크롤하는 동안 걸을지) */
const PIN_RATIO = 2.5;
/** 화면 고정 연출을 켤 조건 (좁거나 낮은 화면은 세로 목록으로 보여줍니다) */
const PIN_QUERY = '(min-width: 900px) and (min-height: 640px)';
/** 전체 진행도 중 이만큼 왔을 때 길 끝에 도착합니다 (남은 구간은 도착한 모습을 잠깐 보여줍니다) */
const WALK_END = 0.9;

/**
 * 산책길 (viewBox 1000 × 600 기준 좌표)
 * 왼쪽 아래에서 출발해 오른쪽 위 '지금, 여기'까지 구불구불 이어집니다.
 */
const PATH_D = 'M 30 540 C 200 540, 240 400, 340 400 S 480 540, 570 500 S 660 280, 760 280 S 920 200, 975 70';

/**
 * 정류장 카드 자리 (지도 영역 기준 %)
 * at: 캐릭터가 길의 몇 % 지점에 오면 카드가 켜지는지 (0~1)
 * 이야기 3개 + 마지막 '지금, 여기' 순서입니다.
 */
const STOP_SLOTS = [
  { at: 0.2, left: '11%', top: '30%' },
  { at: 0.47, left: '40%', top: '0%' },
  { at: 0.72, left: '71%', top: '48%' },
  { at: 0.96, left: '67%', top: '-2%' },
];

/**
 * 카드 개수에 맞는 자리 목록을 돌려줍니다. 마지막 '지금' 카드는 항상 마지막 자리에 둡니다.
 * @param {number} count - 카드 개수 (이야기 수 + 1)
 * @returns {Array<{ at: number, left: string, top: string }>}
 */
const getSlots = (count) => [...STOP_SLOTS.slice(0, count - 1), STOP_SLOTS[STOP_SLOTS.length - 1]];

/** 걸을 때 통통 튀는 움직임 */
const step = keyframes`
  to { transform: translateY(-6px) rotate(4deg); }
`;

const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.72rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--graphite)',
};

/** 0~1 사이로 자릅니다. */
const clamp01 = (value) => Math.min(1, Math.max(0, value));

/**
 * StopCard 컴포넌트
 * 산책길의 정류장 카드 하나입니다. 캐릭터가 닿으면(isOn) 선명해지고 분홍 그림자가 생깁니다.
 *
 * Props:
 * @param {string} label - 위쪽 작은 글자 (예: 'Stop 01') [Required]
 * @param {string} title - 제목 [Required]
 * @param {React.ReactNode} children - 본문 [Required]
 * @param {boolean} isOn - 켜진 상태 [Optional, 기본값: true]
 * @param {boolean} isNow - 마지막 '지금, 여기' 카드 (라벨이 분홍) [Optional, 기본값: false]
 * @param {object} sx - 위치 등 추가 스타일 [Optional]
 *
 * Example usage:
 * <StopCard label="Stop 01" title="나의 개발 스토리" isOn>본문</StopCard>
 */
function StopCard({ label, title, children, isOn = true, isNow = false, sx }) {
  return (
    <Box
      component="li"
      sx={{
        p: { xs: 2.25, md: 2.5 },
        bgcolor: 'var(--paper)',
        border: '1.5px solid var(--ink)',
        borderRadius: '14px',
        opacity: isOn ? 1 : 0.25,
        transform: isOn ? 'none' : 'translateY(10px) scale(0.96)',
        boxShadow: isOn ? '6px 6px 0 var(--signal)' : 'none',
        transition: 'opacity 500ms ease, transform 500ms cubic-bezier(0.2, 1.2, 0.4, 1), box-shadow 500ms ease',
        ...sx,
      }}
    >
      <Typography sx={{ ...monoSx, ...(isNow && { color: 'var(--signal)' }) }}>{ label }</Typography>
      <Typography component="h3" sx={{ m: 0, mt: 0.75, mb: 0.75, fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.03em' }}>
        { title }
      </Typography>
      { children }
    </Box>
  );
}

/**
 * StoryWalk 컴포넌트
 * About 페이지의 '산책 지도'입니다. 스크롤하면 화면이 고정된 채로 나영 캐릭터가 점선 길을 따라 걸어가고,
 * 정류장(이야기 01 · 02 · 03 → 지금, 여기)에 닿을 때마다 카드가 켜집니다.
 * - 좁은 화면이나 '동작 줄이기'를 켠 경우에는 세로로 쌓인 정적인 길로 보여줍니다.
 * - 이야기 문구는 sections(Supabase)에서 오므로, 관리자가 고치면 바로 반영됩니다.
 *
 * Props:
 * @param {object} basicInfo - { name, education, major, experience, photo } [Required]
 * @param {Array<{ id: string, title: string, content: string }>} sections - 이야기 목록 [Required]
 * @param {string} status - 지금 상태 문구 (예: 'Open to work') [Optional]
 *
 * Example usage:
 * <StoryWalk basicInfo={ aboutMeData.basicInfo } sections={ aboutMeData.sections } status="Open to work" />
 */
function StoryWalk({ basicInfo, sections, status = '' }) {
  const isMotionAllowed = useMotionAllowed();
  const isWide = useMediaQuery(PIN_QUERY, { noSsr: true });
  // 정류장 자리는 4개(이야기 3 + 지금)까지 준비되어 있습니다.
  const isPinned = isMotionAllowed && isWide && sections.length > 0 && sections.length < STOP_SLOTS.length;

  const sectionRef = useRef(null);
  const pathRef = useRef(null);
  const walkerRef = useRef(null);
  const [reached, setReached] = useState(0);

  const stops = [
    ...sections.map((section, index) => ({
      id: section.id,
      label: `Stop ${String(index + 1).padStart(2, '0')}`,
      title: section.title,
      body: section.content,
    })),
    { id: 'now', label: '● Now · 지금, 여기', title: `${basicInfo.name} · ${basicInfo.experience} ${basicInfo.major}`, isNow: true },
  ];
  const slots = getSlots(stops.length);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const walker = walkerRef.current;
    if (!isPinned || !section || !path || !walker) return undefined;

    let frameId = 0;
    let idleTimer = 0;
    let lastT = -1;
    const totalLength = path.getTotalLength();
    const stopSlots = getSlots(sections.length + 1);

    const update = () => {
      frameId = 0;
      const rect = section.getBoundingClientRect();
      const progress = clamp01(-rect.top / (section.offsetHeight - window.innerHeight));
      const t = clamp01(progress / WALK_END);

      // 길 위의 점 → 지도 영역의 % 위치 (viewBox 1000 × 600)
      const point = path.getPointAtLength(totalLength * t);
      walker.style.left = `${point.x / 10}%`;
      walker.style.top = `${point.y / 6}%`;

      // 움직이는 동안만 통통 걷습니다.
      if (lastT >= 0 && Math.abs(t - lastT) > 0.0005) {
        walker.dataset.walking = 'true';
        window.clearTimeout(idleTimer);
        idleTimer = window.setTimeout(() => { walker.dataset.walking = 'false'; }, 250);
      }
      lastT = t;

      const nextReached = stopSlots.filter((slot) => t >= slot.at - 0.03).length;
      setReached((previous) => (previous === nextReached ? previous : nextReached));
    };
    const requestUpdate = () => { if (!frameId) frameId = requestAnimationFrame(update); };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      cancelAnimationFrame(frameId);
      window.clearTimeout(idleTimer);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, [isPinned, sections.length]);

  /** 카드 본문 (이야기 문장 또는 '지금' 정보) */
  const renderBody = (stop) => (stop.isNow ? (
    <>
      <Typography sx={{ fontSize: '0.92rem', lineHeight: 1.65, color: 'var(--graphite)' }}>{ basicInfo.education }</Typography>
      { status && (
        <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, mt: 1, px: 1.25, py: 0.4, border: '1px solid var(--ink)', borderRadius: 999, fontSize: '0.8rem', fontWeight: 600 }}>
          <Box component="span" aria-hidden sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: 'var(--signal)' }} />
          { status }
        </Box>
      ) }
    </>
  ) : (
    <Typography sx={{ fontSize: '0.92rem', lineHeight: 1.7, color: 'var(--ink)', whiteSpace: 'pre-line' }}>{ stop.body }</Typography>
  ));

  const avatar = (size) => (
    <Avatar
      src={ getPublicAsset(basicInfo.photo) }
      alt={ `${basicInfo.name} 프로필 캐릭터` }
      sx={{ width: size, height: size, border: '1.5px solid var(--ink)', bgcolor: 'var(--paper-deep)' }}
    />
  );

  const heading = (
    <Box>
      <Typography component="p" sx={{ m: 0, fontFamily: 'var(--font-serif)', fontSize: { xs: '2.8rem', md: 'clamp(3rem, 5vw, 4.4rem)' }, lineHeight: 0.95 }}>
        Walk with
        <Box component="em" sx={{ display: 'block', color: 'var(--signal)' }}>{ 'Nayeong.' }</Box>
      </Typography>
    </Box>
  );

  /* 좁은 화면 · 동작 줄이기: 세로로 이어진 정적인 길 */
  if (!isPinned) {
    return (
      <Box component="section" aria-label="나의 이야기">
        <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, mb: { xs: 4, md: 5 } }}>
          { heading }
          { avatar(64) }
        </Box>
        <Box
          component="ol"
          sx={{
            m: 0,
            p: 0,
            pl: { xs: 3, sm: 4 },
            listStyle: 'none',
            display: 'grid',
            gap: { xs: 3, sm: 3.5 },
            position: 'relative',
            // 왼쪽 점선 길
            '&::before': { content: '""', position: 'absolute', left: { xs: 7, sm: 11 }, top: 8, bottom: 8, borderLeft: '2px dotted var(--ink)' },
          }}
        >
          { stops.map((stop) => (
            <StopCard key={ stop.id } label={ stop.label } title={ stop.title } isNow={ stop.isNow } sx={{ maxWidth: 560 }}>
              { renderBody(stop) }
            </StopCard>
          )) }
        </Box>
      </Box>
    );
  }

  /* 넓은 화면: 화면을 고정하고 스크롤로 걷기 */
  return (
    <Box
      ref={ sectionRef }
      component="section"
      aria-label="나의 이야기"
      sx={{ position: 'relative', height: `calc(100vh * ${1 + PIN_RATIO})` }}
    >
      {/* 위쪽 내비게이션 높이만큼 비워 둡니다 */}
      <Box sx={{ position: 'sticky', top: 0, height: '100vh', pt: '96px', pb: 4, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 3 }}>
          { heading }
          <Typography sx={{ ...monoSx, color: 'var(--signal)' }} aria-hidden>스크롤하면 나영이가 걸어가요 ↓</Typography>
        </Box>

        {/* 지도 영역 */}
        <Box sx={{ position: 'relative', flex: 1, mt: 2 }}>
          <Box component="svg" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
            <path
              ref={ pathRef }
              d={ PATH_D }
              fill="none"
              stroke="var(--ink)"
              strokeWidth="2"
              strokeDasharray="2 10"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </Box>

          {/* 걷는 나영이 */}
          <Box
            ref={ walkerRef }
            aria-hidden
            data-walking="false"
            sx={{
              position: 'absolute',
              left: '3%',
              top: '90%',
              zIndex: 2,
              transform: 'translate(-50%, -88%)',
              '& .MuiAvatar-root': { boxShadow: '0 10px 18px -10px rgba(0, 0, 0, 0.4)' },
              '&[data-walking="true"] .MuiAvatar-root': { animation: `${step} 0.45s ease-in-out infinite alternate` },
            }}
          >
            { avatar(76) }
          </Box>

          {/* 정류장 카드 */}
          <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none' }}>
            { stops.map((stop, index) => (
              <StopCard
                key={ stop.id }
                label={ stop.label }
                title={ stop.title }
                isNow={ stop.isNow }
                isOn={ index < reached }
                sx={{ position: 'absolute', left: slots[index].left, top: slots[index].top, width: 'min(300px, 22vw)', zIndex: 1 }}
              >
                { renderBody(stop) }
              </StopCard>
            )) }
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default StoryWalk;
