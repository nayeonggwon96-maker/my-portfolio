import { memo } from 'react';
import { Avatar, Box, Button, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import { useHomeData } from '../../../hooks/use-portfolio';
import { getPublicAsset } from '../../about/about-me-data';
import TopSkillList from '../../about/top-skill-list';
import { secondaryButtonSx } from '../../projects/project-button-styles';

/** 작은 모노 레이블 글자 스타일 */
const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.75rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--graphite)',
};

/** 글을 n 줄까지만 보여주고 나머지는 '…' */
const clampSx = (lines) => ({
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: lines,
  overflow: 'hidden',
});

/**
 * HomeAboutMe 컴포넌트
 * Home About 섹션의 'About Me 요약'입니다. 데이터는 useHomeData() 로 PortfolioContext 에서 받습니다.
 * - 메인: showInHome 섹션 요약 ('나의 개발 스토리'가 첫 번째, 2~3줄)
 * - 사이드: 프로필 사진 + 기본 정보 카드
 * - 하단: 숙련도 상위 4개 스킬 + '더 알아보기' 버튼 (→ About Me 탭)
 * About 탭에서 내용을 고치면 이 컴포넌트만 다시 그려집니다.
 *
 * Props:
 * @param {string} statement - 맨 위 큰 문장 [Required]
 *
 * Example usage:
 * <HomeAboutMe statement={ PROFILE.statement } />
 */
function HomeAboutMe({ statement }) {
  const { content, skills, basicInfo } = useHomeData();

  const infoRows = [
    { id: 'education', label: 'Education', value: basicInfo.education },
    { id: 'major', label: 'Role', value: basicInfo.major },
    { id: 'experience', label: 'Experience', value: basicInfo.experience },
  ];

  return (
    <Box sx={{ mb: { xs: 8, md: 12 } }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 8fr) minmax(0, 4fr)' }, gap: { xs: 4, md: 5 }, alignItems: 'start' }}>
        {/* 메인: 큰 문장 + About Me 요약 */}
        <Box>
          <Typography sx={ monoSx }>Statement</Typography>
          <Typography sx={{ mt: 1.5, fontWeight: 800, fontSize: { xs: '1.6rem', md: '2.3rem' }, lineHeight: 1.3, letterSpacing: '-0.03em' }}>
            { statement }
          </Typography>

          { content.length > 0 && (
            <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', mt: { xs: 4, md: 5 }, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: { xs: 2, md: 3 } }}>
              { content.map((section, index) => (
                <Box
                  component="li"
                  key={ section.id }
                  sx={{
                    p: { xs: 3, md: 4 },
                    bgcolor: 'var(--paper-deep)',
                    borderTop: '3px solid var(--ink)',
                    transition: 'border-color 200ms ease',
                    '&:hover': { borderColor: 'var(--signal)' },
                  }}
                >
                  <Typography sx={ monoSx }>{ `(${String(index + 1).padStart(2, '0')})` }</Typography>
                  <Typography component="h3" sx={{ m: 0, mt: 1, fontWeight: 800, fontSize: { xs: '1.4rem', md: '1.6rem' }, lineHeight: 1.25, letterSpacing: '-0.03em', color: 'var(--ink)' }}>
                    { section.title }
                  </Typography>
                  <Typography title={ section.content } sx={{ mt: 2, fontSize: { xs: '1.05rem', md: '1.15rem' }, lineHeight: 1.8, color: 'var(--ink)', ...clampSx(3) }}>
                    { section.summary }
                  </Typography>
                </Box>
              )) }
            </Box>
          ) }
        </Box>

        {/* 사이드: 프로필 + 기본 정보 */}
        <Box
          component="aside"
          aria-label="기본 정보"
          sx={{ p: { xs: 3, md: 3.5 }, border: '1px solid var(--ink)', borderRadius: '4px', display: 'flex', flexDirection: { xs: 'row', md: 'column' }, alignItems: { xs: 'center', md: 'flex-start' }, gap: { xs: 2.5, md: 3 } }}
        >
          <Avatar
            src={ getPublicAsset(basicInfo.photo) }
            alt={ `${basicInfo.name} 프로필 캐릭터` }
            sx={{ width: { xs: 88, md: 120 }, height: { xs: 88, md: 120 }, border: '1px solid var(--ink)', bgcolor: 'var(--paper-deep)', flexShrink: 0 }}
          />
          <Box sx={{ minWidth: 0, width: '100%' }}>
            <Typography component="p" sx={{ fontWeight: 800, fontSize: { xs: '1.6rem', md: '2rem' }, lineHeight: 1.1, letterSpacing: '-0.03em' }}>
              { basicInfo.name }
            </Typography>
            <Box component="dl" sx={{ m: 0, mt: 1.5, borderTop: '1px solid var(--line)' }}>
              { infoRows.map((row) => (
                <Box key={ row.id } sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 1.5, py: 1, borderBottom: '1px solid var(--line)' }}>
                  <Box component="dt" sx={{ ...monoSx, fontSize: '0.7rem' }}>{ row.label }</Box>
                  <Box component="dd" sx={{ m: 0, fontWeight: 600, fontSize: '0.95rem', textAlign: 'right' }}>{ row.value }</Box>
                </Box>
              )) }
            </Box>
          </Box>
        </Box>
      </Box>

      {/* 하단: 주요 스킬 4개 + 더 알아보기 */}
      <Box sx={{ mt: { xs: 4, md: 5 }, display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'auto minmax(0, 1fr) auto' }, alignItems: 'center', gap: { xs: 2, md: 3 } }}>
        <Typography sx={ monoSx }>Main skills</Typography>
        <TopSkillList skills={ skills } />
        <Button
          component={ RouterLink }
          to="/about"
          endIcon={ <ArrowOutwardRoundedIcon /> }
          sx={{ ...secondaryButtonSx, justifySelf: { xs: 'start', md: 'end' } }}
        >
          더 알아보기
        </Button>
      </Box>
    </Box>
  );
}

export default memo(HomeAboutMe);
