import { Avatar, Box, Card, CardContent, Typography } from '@mui/material';
import { getPublicAsset } from './about-me-data';

/** 작은 모노 레이블 글자 스타일 */
const monoSx = {
  fontFamily: 'var(--font-mono)',
  fontSize: '0.72rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--graphite)',
};

/**
 * BasicInfoCard 컴포넌트
 * About 페이지 맨 위의 기본 정보 카드입니다. 왼쪽에 프로필 사진, 오른쪽에 이름 · 학력 · 직무 · 경력을 보여줍니다.
 * 모바일에서는 사진이 위, 정보가 아래로 쌓입니다.
 *
 * Props:
 * @param {object} basicInfo - { name, education, major, experience, photo } [Required]
 *
 * Example usage:
 * <BasicInfoCard basicInfo={ aboutMeData.basicInfo } />
 */
function BasicInfoCard({ basicInfo }) {
  const { name, education, major, experience, photo } = basicInfo;

  const rows = [
    { id: 'education', label: 'Education · 학력', value: education },
    { id: 'major', label: 'Role · 직무', value: major },
    { id: 'experience', label: 'Experience · 경력', value: experience },
  ];

  return (
    <Card
      component="section"
      aria-label="기본 정보"
      elevation={ 0 }
      sx={{ border: '1px solid var(--ink)', borderRadius: '4px', bgcolor: 'var(--paper)', color: 'var(--ink)' }}
    >
      <CardContent
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'auto 1fr' },
          alignItems: 'center',
          gap: { xs: 3, sm: 4, md: 6 },
          p: { xs: 3, md: 5 },
          '&:last-child': { pb: { xs: 3, md: 5 } },
        }}
      >
        <Avatar
          src={ getPublicAsset(photo) }
          alt={ `${name} 프로필 캐릭터` }
          sx={{
            width: { xs: 120, md: 168 },
            height: { xs: 120, md: 168 },
            justifySelf: { xs: 'center', sm: 'start' },
            border: '1px solid var(--ink)',
            bgcolor: 'var(--paper-deep)',
          }}
        />

        <Box>
          <Typography sx={ monoSx }>Name · 이름</Typography>
          <Typography component="p" sx={{ mt: 0.5, fontWeight: 800, fontSize: { xs: '2rem', md: '2.6rem' }, lineHeight: 1.1, letterSpacing: '-0.03em' }}>
            { name }
          </Typography>

          <Box
            component="dl"
            sx={{
              m: 0,
              mt: { xs: 2.5, md: 3 },
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
              borderTop: '1px solid var(--line)',
            }}
          >
            { rows.map((row) => (
              <Box
                key={ row.id }
                sx={{
                  py: { xs: 1.5, md: 2 },
                  pr: { md: 2 },
                  borderBottom: { xs: '1px solid var(--line)', md: 'none' },
                }}
              >
                <Box component="dt" sx={ monoSx }>{ row.label }</Box>
                <Box component="dd" sx={{ m: 0, mt: 0.5, fontSize: { xs: '1.05rem', md: '1.15rem' }, fontWeight: 600 }}>
                  { row.value }
                </Box>
              </Box>
            )) }
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default BasicInfoCard;
