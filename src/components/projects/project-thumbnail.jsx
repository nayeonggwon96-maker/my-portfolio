import { useEffect, useRef, useState } from 'react';
import { Box, Skeleton, Typography } from '@mui/material';
import { getThumbnailSrc } from '../../utils/thumbnail';

/**
 * ProjectThumbnail 컴포넌트
 * 배포 사이트의 스크린샷을 4:3 비율로 보여줍니다.
 * 이미지가 도착하기 전에는 스켈레톤을, 실패하면 프로젝트 이름을 대신 보여줍니다.
 *
 * Props:
 * @param {string} thumbnailUrl - DB 의 thumbnail_url [Required]
 * @param {string} title - 프로젝트 이름 (대체 텍스트) [Required]
 * @param {number} width - 요청할 이미지 너비(px) [Optional, 기본값: 800]
 * @param {boolean} isPriority - 첫 화면에 바로 보이는 이미지 여부. true 면 먼저 내려받습니다 [Optional, 기본값: false]
 * @param {object} sx - 바깥 박스에 추가할 스타일 [Optional]
 *
 * Example usage:
 * <ProjectThumbnail thumbnailUrl={ project.thumbnail_url } title={ project.title } isPriority />
 */
function ProjectThumbnail({ thumbnailUrl, title, width = 800, isPriority = false, sx }) {
  const imageRef = useRef(null);
  const [status, setStatus] = useState('loading');
  const src = getThumbnailSrc(thumbnailUrl, width);

  // 캐시에서 즉시 불러온 경우 onLoad 가 붙기 전에 끝났을 수 있어 한 번 더 확인합니다.
  useEffect(() => {
    if (imageRef.current?.complete && imageRef.current.naturalWidth > 0) {
      setStatus('loaded');
    }
  }, [src]);

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        aspectRatio: '4 / 3',
        overflow: 'hidden',
        bgcolor: 'var(--paper-deep)',
        ...sx,
      }}
    >
      { status === 'loading' && (
        <Skeleton
          variant="rectangular"
          animation="wave"
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        />
      ) }

      { status === 'error' || !src ? (
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 2,
            background: 'var(--paper-deep)',
          }}
        >
          <Typography sx={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.4rem', color: 'var(--graphite)' }}>
            { title }
          </Typography>
        </Box>
      ) : (
        <Box
          component="img"
          ref={ imageRef }
          className="project-thumbnail-image"
          src={ src }
          alt={ `${title} 사이트 화면` }
          width={ 4 }
          height={ 3 }
          loading={ isPriority ? 'eager' : 'lazy' }
          fetchPriority={ isPriority ? 'high' : 'auto' }
          decoding="async"
          draggable={ false }
          onLoad={ () => setStatus('loaded') }
          onError={ () => setStatus('error') }
          sx={{
            display: 'block',
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'top',
            opacity: status === 'loaded' ? 1 : 0,
            transition: 'opacity 300ms ease, transform 400ms ease',
            userSelect: 'none',
          }}
        />
      ) }
    </Box>
  );
}

export default ProjectThumbnail;
