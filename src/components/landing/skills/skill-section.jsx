import { useEffect, useRef, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import { Link as RouterLink } from 'react-router-dom';
import SectionHeader from '../../ui/section-header';
import { LEVELS, SKILLS, findLevel, projectsForSkill } from './skill-data';
import { useProjects } from '../../../hooks/use-projects';
import { useHomeData } from '../../../hooks/use-portfolio';
import TopSkillList from '../../about/top-skill-list';
import { secondaryButtonSx } from '../../projects/project-button-styles';

/** 영수증 줄이 하나씩 출력되는 간격(ms) */
const PRINT_STEP = 120;

/** 영수증 위 작은 모노 글자 */
const receiptMonoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.75rem',
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
};

/** 영수증의 점선 구분선 */
const dashedRuleSx = { borderTop: '1.5px dashed #111111', my: 2 };

/**
 * '1' → '01' 처럼 두 자리로 바꿉니다.
 * @param {number} value
 * @returns {string}
 */
function pad2(value) {
  return String(value).padStart(2, '0');
}

/**
 * 오늘 날짜를 '2026.12.07' 형태로 만듭니다. (서울 기준)
 * @returns {string}
 */
function todayLabel() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date());
  return parts.replaceAll('-', '.');
}

/**
 * 화면에 처음 들어왔는지 알려주는 훅 (한 번 true 가 되면 계속 true)
 * @param {React.RefObject<HTMLElement>} ref
 * @returns {boolean}
 */
function useHasEntered(ref) {
  const [hasEntered, setHasEntered] = useState(() => (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ));

  useEffect(() => {
    if (hasEntered || !ref.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setHasEntered(true);
        observer.disconnect();
      }
    }, { threshold: 0.25 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [hasEntered, ref]);

  return hasEntered;
}

/**
 * SkillSection 컴포넌트
 * RayRayLab 의 수상 내역 종이를 응용한 '스킬 영수증'입니다.
 * - 화면에 들어오면 영수증 줄이 위에서부터 한 줄씩 출력되듯 나타납니다.
 * - 각 줄: (번호) 기술 이름 · 숙련도 단계 · 사용한 프로젝트 수 (DB tech_stack 에서 자동 집계)
 * - 프로젝트가 있는 줄을 누르면 Projects 가 그 기술로 필터됩니다.
 * - 왼쪽 아래: About Me 숙련도 상위 4개 (PortfolioContext) + '전체 스킬 보기' 버튼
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
  const receiptRef = useRef(null);
  const hasEntered = useHasEntered(receiptRef);

  const rows = SKILLS.map((skill) => {
    const used = projectsForSkill(skill, projects);
    const since = used.map((project) => project.period).filter(Boolean).sort()[0];
    return { skill, used, since, level: findLevel(skill.level) };
  });

  // 영수증 출력 순서: 머리글(0) → 기술 줄(1~5) → 합계(6)
  const printSx = (order) => ({
    opacity: hasEntered ? 1 : 0,
    transform: hasEntered ? 'translateY(0)' : 'translateY(-10px)',
    transition: `opacity 400ms ease ${order * PRINT_STEP}ms, transform 400ms ease ${order * PRINT_STEP}ms`,
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  });

  return (
    <Box
      component="section"
      id="skills"
      aria-labelledby="skills-title"
      sx={{
        // 컨테이너 밖까지 잉크색 띠가 이어지도록 좌우로 넓힙니다.
        mx: { xs: -2, sm: -3 },
        px: { xs: 2, sm: 3, md: 6 },
        py: { xs: 8, md: 12 },
        bgcolor: '#111111',
        color: '#F4F2EE',
        borderRadius: { md: '4px' },
      }}
    >
      <SectionHeader index={ index } label="Skills" id="skills-title" title="SKILL RECEIPT" isInverse />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 5fr) minmax(0, 7fr)' }, gap: { xs: 6, md: 8 }, alignItems: 'start' }}>
        {/* 왼쪽: 설명 + 숙련도 기준 */}
        <Box>
          <Typography sx={{ fontSize: { xs: '1.05rem', md: '1.2rem' }, lineHeight: 1.7, color: '#F4F2EE' }}>
            숙련도는 퍼센트 대신 <Box component="strong" sx={{ color: 'var(--signal)' }}>무엇을 해 봤는지</Box>로 적었어요.
            프로젝트 수는 등록된 작업물의 기술 스택에서 자동으로 세요.
          </Typography>
          <Box component="dl" sx={{ mt: 4, mb: 0, borderTop: '1px solid rgba(244, 242, 238, 0.25)' }}>
            { LEVELS.map((level) => (
              <Box key={ level.level } sx={{ display: 'grid', gridTemplateColumns: '96px 1fr', gap: 2, py: 1.5, borderBottom: '1px solid rgba(244, 242, 238, 0.25)' }}>
                <Box component="dt" sx={{ ...receiptMonoSx, color: '#F4F2EE' }}>{ `Lv${level.level} ${level.name}` }</Box>
                <Box component="dd" sx={{ m: 0, fontSize: '0.9rem', color: 'rgba(244, 242, 238, 0.7)' }}>{ level.text }</Box>
              </Box>
            )) }
          </Box>

          {/* About Me 숙련도 상위 4개 — About 탭에서 숙련도를 바꾸면 순서도 바로 바뀝니다. */}
          <Box sx={{ mt: { xs: 5, md: 6 } }}>
            <Typography sx={{ ...receiptMonoSx, mb: 1.5, color: 'rgba(244, 242, 238, 0.7)' }}>Top 4 · About Me 숙련도 기준</Typography>
            <TopSkillList skills={ topSkills } isInverse maxColumns={ 2 } ariaLabel="숙련도 상위 4개 스킬" />
            <Button
              component={ RouterLink }
              to="/about"
              endIcon={ <ArrowOutwardRoundedIcon /> }
              sx={{
                ...secondaryButtonSx,
                mt: 2.5,
                color: '#F4F2EE',
                borderColor: '#F4F2EE',
                '&:hover': { ...secondaryButtonSx['&:hover'], bgcolor: '#F4F2EE', color: '#111111' },
              }}
            >
              전체 스킬 보기
            </Button>
          </Box>
        </Box>

        {/* 오른쪽: 영수증 */}
        <Box
          ref={ receiptRef }
          sx={{
            position: 'relative',
            p: { xs: 2.5, md: 4 },
            pb: { xs: 4, md: 5 },
            bgcolor: '#F4F2EE',
            color: '#111111',
            transform: { md: 'rotate(-1.5deg)' },
            boxShadow: '0 30px 60px rgba(0, 0, 0, 0.35)',
            // 영수증 아래쪽 톱니 모양
            '&::after': {
              content: '""',
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: -10,
              height: 10,
              background: 'linear-gradient(-45deg, transparent 6px, #F4F2EE 0) 0 0 / 12px 10px repeat-x, linear-gradient(45deg, transparent 6px, #F4F2EE 0) 0 0 / 12px 10px repeat-x',
            },
          }}
        >
          <Box sx={{ textAlign: 'center', ...printSx(0) }}>
            <Typography sx={{ ...receiptMonoSx, fontWeight: 500 }}>Nayeong Kwon — Skill Receipt</Typography>
            <Typography sx={{ ...receiptMonoSx, mt: 0.5, color: '#6B6B6B' }}>{ `${todayLabel()} · Seoul` }</Typography>
          </Box>
          <Box sx={{ ...dashedRuleSx, ...printSx(0) }} />

          <Box component="ul" aria-label="주력 기술" sx={{ m: 0, p: 0, listStyle: 'none' }}>
            { rows.map(({ skill, used, since, level }, rowIndex) => {
              const hasProjects = used.length > 0;
              const detail = hasProjects
                ? `${used.map((project) => project.title).join(', ')} · since ${since ?? '—'}`
                : '아직 등록된 프로젝트가 없어요 · 학습 중';
              const content = (
                <>
                  <Box sx={{ display: 'flex', alignItems: 'baseline', gap: { xs: 1, md: 1.5 } }}>
                    <Box component="span" sx={{ ...receiptMonoSx, color: '#6B6B6B' }}>{ `(${pad2(rowIndex + 1)})` }</Box>
                    <Box
                      component="span"
                      className="receipt-name"
                      sx={{
                        fontFamily: 'var(--font-display)',
                        fontWeight: 800,
                        fontSize: { xs: '1.3rem', sm: '1.6rem', md: '2.2rem' },
                        lineHeight: 1.1,
                        letterSpacing: '-0.03em',
                        transition: 'transform 250ms ease',
                      }}
                    >
                      { skill.name }
                    </Box>
                    {/* 이름과 숫자 사이 점선 (영수증 느낌) */}
                    <Box aria-hidden sx={{ flex: 1, minWidth: 8, borderBottom: '2px dotted #111111', transform: 'translateY(-6px)' }} />
                    <Box component="span" sx={{ ...receiptMonoSx, fontWeight: 500, whiteSpace: 'nowrap' }}>
                      { `Lv${skill.level}` }
                      {/* 좁은 화면에서는 단계 이름을 숨기고 숫자만 보여줍니다 */}
                      <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{ ` ${level?.name ?? ''}` }</Box>
                    </Box>
                    <Box component="span" sx={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: { xs: '1.1rem', md: '1.4rem' }, minWidth: { xs: 28, md: 40 }, textAlign: 'right' }}>
                      { `×${used.length}` }
                    </Box>
                  </Box>
                  <Box sx={{ pl: { xs: 4.5, md: 5.5 }, mt: 0.5, fontSize: '0.8rem', color: '#6B6B6B' }}>
                    { detail }
                    { hasProjects && <Box component="span" className="receipt-arrow" sx={{ ml: 1, opacity: 0, color: 'var(--signal)', transition: 'opacity 200ms ease' }}>→ 프로젝트 보기</Box> }
                  </Box>
                </>
              );

              const rowSx = {
                display: 'block',
                py: 1.25,
                px: 1,
                mx: -1,
                color: '#111111',
                borderRadius: '2px',
                ...printSx(rowIndex + 1),
              };

              return (
                <li key={ skill.id }>
                  { hasProjects ? (
                    <Box
                      component={ RouterLink }
                      to={ `/projects?tech=${skill.id}` }
                      aria-label={ `${skill.name}, Lv${skill.level} ${level?.name}, 프로젝트 ${used.length}개 — 이 기술로 만든 프로젝트 보기` }
                      sx={{
                        ...rowSx,
                        '&:hover': { color: '#111111', textDecoration: 'none', bgcolor: 'rgba(17, 17, 17, 0.06)' },
                        '&:hover .receipt-name, &:focus-visible .receipt-name': { transform: 'translateX(4px)' },
                        '&:hover .receipt-arrow, &:focus-visible .receipt-arrow': { opacity: 1 },
                      }}
                    >
                      { content }
                    </Box>
                  ) : (
                    <Box sx={ rowSx }>{ content }</Box>
                  ) }
                </li>
              );
            }) }
          </Box>

          <Box sx={{ ...dashedRuleSx, ...printSx(SKILLS.length + 1) }} />
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, ...printSx(SKILLS.length + 1) }}>
            <Box component="span" sx={{ ...receiptMonoSx, fontWeight: 500 }}>Total</Box>
            <Box aria-hidden sx={{ flex: 1, borderBottom: '2px dotted #111111', transform: 'translateY(-4px)' }} />
            <Box component="span" sx={{ fontWeight: 800, fontSize: { xs: '1rem', md: '1.15rem' } }}>계속 성장 중</Box>
          </Box>
          <Typography sx={{ ...receiptMonoSx, mt: 3, textAlign: 'center', color: '#6B6B6B', ...printSx(SKILLS.length + 1) }}>
            Thank you for visiting
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

export default SkillSection;
