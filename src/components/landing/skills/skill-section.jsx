import { useEffect, useRef, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import { Link as RouterLink } from 'react-router-dom';
import SectionHeader from '../../ui/section-header';
import { BUILD_SKILLS, DESIGN_SKILLS, LEVELS, findLevel, projectsForSkill } from './skill-data';
import { useProjects } from '../../../hooks/use-projects';
import { useMotionAllowed } from '../../../hooks/use-motion-allowed';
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
          <Box sx={{ ...monoSx, mt: 1.5, color: 'var(--signal)' }}>{ content.skill.use }</Box>
        </>
      ) }
    </Box>
  );
}

/**
 * SkillSection 컴포넌트
 * 화면을 가득 채우는 큰 디자인 도구 목록 + 마우스를 따라다니는 카드입니다.
 * - 마우스를 올린 줄만 또렷해지고 나머지는 흐려지며, 커서 옆 검정 카드에 숙련도 · 주로 하는 일이 나옵니다.
 * - 마우스가 없는 기기(모바일)에서는 카드 대신 줄 아래에 설명이 바로 보입니다.
 * - 아래: 'Built with AI' 구현 기술 한 줄 (누르면 그 기술로 만든 프로젝트만 보기) + 숙련도 단계 설명 + '전체 스킬 보기' 버튼
 *
 * Props:
 * @param {string} index - 섹션 번호 [Optional, 기본값: '03']
 *
 * Example usage:
 * <SkillSection />
 */
function SkillSection({ index = '03' }) {
  const { projects } = useProjects();
  const isAnimated = useMotionAllowed();
  const listRef = useRef(null);
  const cardRef = useRef(null);
  const hasEntered = useHasEntered(listRef);
  const [hoveredId, setHoveredId] = useState(null);

  const rows = DESIGN_SKILLS.map((skill) => ({ skill, level: findLevel(skill.level) }));
  const buildSkills = BUILD_SKILLS.map((skill) => ({ skill, count: projectsForSkill(skill, projects).length }));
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
          화면은 <Box component="strong" sx={{ color: 'var(--signal)' }}>디자인 도구</Box>로 직접 그리고, 구현은 AI와 함께 해요.
          숙련도는 퍼센트 대신 무엇을 해 봤는지로 적었어요.
        </Typography>
        <Typography sx={{ ...monoSx, color: 'var(--graphite)', display: 'none', [HOVER_MEDIA]: { display: 'block' } }}>
          ( Hover the skills )
        </Typography>
      </Box>

      <Box
        ref={ listRef }
        component="ul"
        aria-label="디자인 도구"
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
          const { skill, level } = row;
          const summary = `Lv${skill.level} ${level?.name}`;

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
                  // 가장 긴 'ILLUSTRATOR' 가 한 줄에 들어가는 크기
                  fontSize: { xs: 'clamp(1.4rem, 6.9vw, 4rem)', md: 'clamp(3rem, 6.2vw, 10rem)' },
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
                { `${skill.use} — ${level?.text}` }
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
          };

          return (
            <li key={ skill.id } onPointerEnter={ () => setHoveredId(skill.id) }>
              <Box className="skill-row" sx={ rowSx }>{ content }</Box>
            </li>
          );
        }) }
      </Box>

      <CursorCard row={ hoveredRow } cardRef={ cardRef } />

      {/* 구현 기술 — AI와 함께 (누르면 그 기술로 만든 프로젝트만 보기) */}
      <Box sx={{ mt: { xs: 4, md: 5 }, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1.25, md: 1.5 } }}>
        <Typography component="h3" sx={{ ...monoSx, m: 0, mr: { xs: 0.5, md: 1.5 }, color: 'var(--graphite)', width: { xs: '100%', sm: 'auto' } }}>
          Built with AI —
        </Typography>
        { buildSkills.map(({ skill, count }) => (
          <Box
            key={ skill.id }
            component={ RouterLink }
            to={ `/projects?tech=${skill.id}` }
            aria-label={ `${skill.name}, 프로젝트 ${count}개 — 이 기술로 만든 프로젝트 보기` }
            sx={{
              display: 'inline-flex',
              alignItems: 'baseline',
              gap: 0.75,
              px: 1.75,
              py: 0.75,
              border: '1px solid var(--line)',
              borderRadius: 999,
              color: 'var(--ink)',
              fontWeight: 600,
              fontSize: '0.9rem',
              textDecoration: 'none',
              transition: 'border-color 200ms ease, background-color 200ms ease, color 200ms ease',
              '&:hover, &:focus-visible': { borderColor: 'var(--ink)', bgcolor: 'var(--ink)', color: 'var(--paper)', textDecoration: 'none' },
            }}
          >
            { skill.name }
            <Box component="span" sx={{ ...monoSx, fontSize: '0.64rem', opacity: 0.6 }}>{ pad2(count) }</Box>
          </Box>
        )) }
      </Box>

      {/* 숙련도 단계 설명 */}
      <Box component="dl" sx={{ m: 0, mt: { xs: 5, md: 7 }, display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: { xs: 2.5, md: 3 } }}>
        { LEVELS.map((item) => (
          <Box key={ item.level } sx={{ borderTop: '1px solid var(--ink)', pt: 1.5 }}>
            <Box component="dt" sx={{ fontWeight: 700, fontSize: '0.92rem' }}>{ `Lv${item.level} ${item.name}` }</Box>
            <Box component="dd" sx={{ m: 0, mt: 0.5, fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--graphite)' }}>{ item.text }</Box>
          </Box>
        )) }
      </Box>

      <Button component={ RouterLink } to="/about" endIcon={ <ArrowOutwardRoundedIcon /> } sx={{ ...secondaryButtonSx, mt: { xs: 4, md: 5 } }}>
        전체 스킬 보기
      </Button>
    </Box>
  );
}

export default SkillSection;
