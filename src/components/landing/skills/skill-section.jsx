import { useEffect, useRef, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import { Link as RouterLink } from 'react-router-dom';
import SectionHeader from '../../ui/section-header';
import { LEVELS, SKILLS, findLevel, projectsForSkill } from './skill-data';
import { useProjects } from '../../../hooks/use-projects';
import { useHomeData } from '../../../hooks/use-portfolio';
import { useMotionAllowed } from '../../../hooks/use-motion-allowed';
import TopSkillList from '../../about/top-skill-list';
import { secondaryButtonSx } from '../../projects/project-button-styles';

/** 줄이 아래에서 하나씩 올라오는 간격(ms) */
const ROW_STEP = 90;

/** 커서 카드의 너비(px)와 커서와의 간격(px) */
const CARD_WIDTH = 300;
const CARD_GAP = 28;

const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.72rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

/** 마우스가 있는 기기에서만 적용할 스타일 */
const HOVER_MEDIA = '@media (hover: hover) and (pointer: fine)';

/**
 * '1' → '01' 처럼 두 자리로 바꿉니다.
 * @param {number} value
 * @returns {string}
 */
function pad2(value) {
  return String(value).padStart(2, '0');
}

/**
 * 화면에 처음 들어왔는지 알려주는 훅 (한 번 true 가 되면 계속 true)
 * @param {React.RefObject<HTMLElement>} ref
 * @returns {boolean}
 */
function useHasEntered(ref) {
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    if (hasEntered || !ref.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setHasEntered(true);
        observer.disconnect();
      }
    }, { threshold: 0.15 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [hasEntered, ref]);

  return hasEntered;
}

/**
 * 4칸 숙련도 막대 (지금 단계 칸만 분홍)
 * @param {{ level: number, isInverse?: boolean }} props
 */
function LevelBar({ level, isInverse = false }) {
  const ink = isInverse ? 'var(--paper)' : 'var(--ink)';
  return (
    <Box component="span" aria-hidden sx={{ display: 'inline-flex', gap: '4px' }}>
      { LEVELS.map((item) => {
        const isFilled = item.level <= level;
        const isCurrent = item.level === level;
        const color = isCurrent ? 'var(--signal)' : ink;
        return (
          <Box
            key={ item.level }
            component="span"
            sx={{ width: 26, height: 8, border: `1px solid ${color}`, bgcolor: isFilled ? color : 'transparent' }}
          />
        );
      }) }
    </Box>
  );
}

/**
 * 쓴 프로젝트 설명 문장
 * @param {Array<{ title: string }>} used - 이 기술을 쓴 프로젝트
 * @returns {string}
 */
function usedText(used) {
  return used.length > 0
    ? `쓴 프로젝트 · ${used.map((project) => project.title).join(', ')}`
    : '아직 프로젝트에서 쓰지 않았어요 · 다음 목표로 배우는 중';
}

/**
 * 마우스를 따라다니는 검정 카드 (마우스가 있는 기기에서만)
 * @param {{ row: object | null, cardRef: React.RefObject<HTMLElement> }} props
 */
function CursorCard({ row, cardRef }) {
  const [shownRow, setShownRow] = useState(row);
  // 카드가 사라지는 동안에도 마지막 내용을 유지합니다.
  if (row && row !== shownRow) setShownRow(row);
  const content = row ?? shownRow;

  return (
    <Box
      ref={ cardRef }
      aria-hidden
      sx={{
        display: 'none',
        [HOVER_MEDIA]: { display: 'block' },
        position: 'fixed',
        left: 0,
        top: 0,
        zIndex: 40,
        width: CARD_WIDTH,
        p: 2.25,
        borderRadius: '14px',
        bgcolor: 'var(--ink)',
        color: 'var(--paper)',
        pointerEvents: 'none',
        opacity: row ? 1 : 0,
        scale: row ? '1' : '0.6',
        transition: 'opacity 250ms ease, scale 350ms cubic-bezier(0.2, 0.8, 0.2, 1)',
      }}
    >
      { content && (
        <>
          <LevelBar level={ content.skill.level } isInverse />
          <Box sx={{ mt: 1.25, mb: 0.75, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.3rem', lineHeight: 1.15, textTransform: 'uppercase', overflowWrap: 'anywhere' }}>
            { content.skill.name }
          </Box>
          <Box sx={{ fontSize: '0.82rem', lineHeight: 1.55, color: 'rgba(244, 242, 238, 0.78)' }}>
            { `Lv${content.skill.level} ${content.level?.name} — ${content.level?.text}` }
          </Box>
          <Box sx={{ mt: 0.75, fontSize: '0.82rem', lineHeight: 1.55, color: 'rgba(244, 242, 238, 0.78)' }}>
            { usedText(content.used) }
          </Box>
          { content.used.length > 0 && (
            <Box sx={{ ...monoSx, mt: 1.5, color: 'var(--signal)' }}>→ Click to see projects</Box>
          ) }
        </>
      ) }
    </Box>
  );
}

/**
 * SkillSection 컴포넌트
 * 화면을 가득 채우는 큰 기술 이름 목록 + 마우스를 따라다니는 카드입니다.
 * - 마우스를 올린 줄만 또렷해지고 나머지는 흐려지며, 커서 옆 검정 카드에 숙련도 · 쓴 프로젝트가 나옵니다.
 * - 마우스가 없는 기기(모바일)에서는 카드 대신 줄 아래에 설명이 바로 보입니다.
 * - 프로젝트가 있는 줄을 누르면 Projects 가 그 기술로 필터됩니다. (DB tech_stack 에서 자동 집계)
 * - 아래: 숙련도 단계 설명 · About Me 숙련도 상위 4개 (PortfolioContext) + '전체 스킬 보기' 버튼
 *
 * Props:
 * @param {string} index - 섹션 번호 [Optional, 기본값: '03']
 *
 * Example usage:
 * <SkillSection />
 */
function SkillSection({ index = '03' }) {
  const { projects } = useProjects();
  const { skills: topSkills } = useHomeData();
  const isAnimated = useMotionAllowed();
  const listRef = useRef(null);
  const cardRef = useRef(null);
  const hasEntered = useHasEntered(listRef);
  const [hoveredId, setHoveredId] = useState(null);

  const rows = SKILLS.map((skill) => ({
    skill,
    used: projectsForSkill(skill, projects),
    level: findLevel(skill.level),
  }));
  const hoveredRow = rows.find((row) => row.skill.id === hoveredId) ?? null;
  const isShown = hasEntered || !isAnimated;

  // 카드가 마우스를 따라다니게 합니다. (오른쪽 끝에 닿으면 커서 왼쪽으로 넘어가요)
  useEffect(() => {
    const moveCard = (event) => {
      const card = cardRef.current;
      if (!card) return;
      const fitsRight = event.clientX + CARD_GAP + CARD_WIDTH < window.innerWidth;
      const x = fitsRight ? event.clientX + CARD_GAP : event.clientX - CARD_GAP - CARD_WIDTH;
      card.style.transform = `translate(${x}px, ${event.clientY}px) translateY(-50%)`;
    };
    window.addEventListener('pointermove', moveCard, { passive: true });
    return () => window.removeEventListener('pointermove', moveCard);
  }, []);

  return (
    <Box component="section" id="skills" aria-labelledby="skills-title" sx={{ py: { xs: 6, md: 10 } }}>
      <SectionHeader index={ index } label="Skills" id="skills-title" />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 3, flexWrap: 'wrap', mt: { xs: 3, md: 5 }, mb: { xs: 2, md: 3 } }}>
        <Typography sx={{ maxWidth: 460, fontSize: { xs: '1rem', md: '1.1rem' }, lineHeight: 1.7 }}>
          숙련도는 퍼센트 대신 <Box component="strong" sx={{ color: 'var(--signal)' }}>무엇을 해 봤는지</Box>로 적었어요.
          프로젝트 수는 작업물의 기술 스택에서 자동으로 세요.
        </Typography>
        <Typography sx={{ ...monoSx, color: 'var(--graphite)', display: 'none', [HOVER_MEDIA]: { display: 'block' } }}>
          ( Hover the skills )
        </Typography>
      </Box>

      <Box
        ref={ listRef }
        component="ul"
        aria-label="주력 기술"
        onPointerLeave={ () => setHoveredId(null) }
        sx={{
          m: 0,
          p: 0,
          listStyle: 'none',
          borderTop: '1px solid var(--ink)',
          // 한 줄에 마우스를 올리면 나머지 줄은 흐려집니다.
          [HOVER_MEDIA]: {
            '&:hover .skill-row': { opacity: 0.18 },
            '& .skill-row:hover, & .skill-row:focus-visible': { opacity: 1 },
          },
        }}
      >
        { rows.map((row, rowIndex) => {
          const { skill, used, level } = row;
          const hasProjects = used.length > 0;
          const summary = `Lv${skill.level} ${level?.name} · ${pad2(used.length)} projects`;

          const content = (
            <>
              <Box component="span" sx={{ ...monoSx, color: 'var(--graphite)', alignSelf: 'center' }}>{ pad2(rowIndex + 1) }</Box>
              <Box
                component="span"
                className="skill-name"
                sx={{
                  minWidth: 0,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  // 가장 긴 'JAVASCRIPT' 가 한 줄에 들어가는 크기
                  fontSize: { xs: 'clamp(1.6rem, 8.4vw, 4rem)', md: 'clamp(3rem, 6.6vw, 11rem)' },
                  lineHeight: 1,
                  letterSpacing: '-0.03em',
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                  transition: 'transform 450ms cubic-bezier(0.2, 0.8, 0.2, 1)',
                }}
              >
                { skill.name }
              </Box>
              <Box component="span" sx={{ gridColumn: { xs: '2', md: 'auto' }, display: 'flex', flexDirection: 'column', alignItems: { xs: 'flex-start', md: 'flex-end' }, gap: 1 }}>
                <LevelBar level={ skill.level } />
                <Box component="span" sx={{ ...monoSx, color: 'var(--graphite)' }}>{ summary }</Box>
              </Box>
              {/* 마우스가 없는 기기에서는 카드 대신 여기에 설명이 보여요 */}
              <Box
                component="span"
                sx={{ gridColumn: '2 / -1', fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--graphite)', [HOVER_MEDIA]: { display: 'none' } }}
              >
                { `${level?.text} · ${usedText(used)}` }
              </Box>
            </>
          );

          const rowSx = {
            display: 'grid',
            gridTemplateColumns: { xs: '28px minmax(0, 1fr)', md: '72px minmax(0, 1fr) auto' },
            alignItems: 'center',
            columnGap: { xs: 1.5, md: 3 },
            rowGap: 1,
            py: { xs: 2.25, md: 2 },
            borderBottom: '1px solid var(--line)',
            color: 'var(--ink)',
            textDecoration: 'none',
            opacity: isShown ? 1 : 0,
            transform: isShown ? 'none' : 'translateY(40px)',
            transition: isAnimated
              ? `opacity 300ms ease, transform 700ms cubic-bezier(0.2, 0.8, 0.2, 1) ${rowIndex * ROW_STEP}ms`
              : 'none',
            [HOVER_MEDIA]: { '&:hover .skill-name': { transform: 'translateX(18px)' } },
            '&:hover': { color: 'var(--ink)', textDecoration: 'none' },
          };

          return (
            <li key={ skill.id } onPointerEnter={ () => setHoveredId(skill.id) }>
              { hasProjects ? (
                <Box
                  component={ RouterLink }
                  to={ `/projects?tech=${skill.id}` }
                  className="skill-row"
                  aria-label={ `${skill.name}, ${summary} — 이 기술로 만든 프로젝트 보기` }
                  sx={ rowSx }
                >
                  { content }
                </Box>
              ) : (
                <Box className="skill-row" sx={ rowSx }>{ content }</Box>
              ) }
            </li>
          );
        }) }
      </Box>

      <CursorCard row={ hoveredRow } cardRef={ cardRef } />

      {/* 숙련도 단계 설명 */}
      <Box component="dl" sx={{ m: 0, mt: { xs: 5, md: 7 }, display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: { xs: 2.5, md: 3 } }}>
        { LEVELS.map((item) => (
          <Box key={ item.level } sx={{ borderTop: '1px solid var(--ink)', pt: 1.5 }}>
            <Box component="dt" sx={{ fontWeight: 700, fontSize: '0.92rem' }}>{ `Lv${item.level} ${item.name}` }</Box>
            <Box component="dd" sx={{ m: 0, mt: 0.5, fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--graphite)' }}>{ item.text }</Box>
          </Box>
        )) }
      </Box>

      {/* About Me 숙련도 상위 4개 — About 탭에서 숙련도를 바꾸면 순서도 바로 바뀝니다. */}
      <Box sx={{ mt: { xs: 6, md: 8 }, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 3fr) minmax(0, 9fr)' }, gap: { xs: 2, md: 4 }, alignItems: 'start' }}>
        <Typography sx={{ ...monoSx, color: 'var(--graphite)' }}>Top 4 · About Me 숙련도 기준</Typography>
        <Box>
          <TopSkillList skills={ topSkills } maxColumns={ 4 } ariaLabel="숙련도 상위 4개 스킬" />
          <Button component={ RouterLink } to="/about" endIcon={ <ArrowOutwardRoundedIcon /> } sx={{ ...secondaryButtonSx, mt: 2.5 }}>
            전체 스킬 보기
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export default SkillSection;
