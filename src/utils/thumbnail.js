/** image.thum.io 썸네일 API 주소의 앞부분 */
const THUM_PREFIX = 'https://image.thum.io/get/';

/**
 * 1200px 너비 화면을 캡처한 뒤 위에서 900px 만 잘라내면 정확히 4:3 비율이 됩니다.
 * (기본 썸네일은 600x600 GIF ~115KB, 옵션 적용 시 PNG ~20KB 로 훨씬 가볍고 빠릅니다.)
 */
const CROP_HEIGHT = 900;

/** 'https://', 'data:' 처럼 주소 형식(scheme)이 붙은 완전한 주소인지 확인합니다. */
const ABSOLUTE_URL_PATTERN = /^[a-z][a-z\d+.-]*:/i;

/**
 * DB 의 thumbnail_url 을 화면에 쓸 이미지 주소로 바꿉니다.
 * - 'thumbnails/pace.jpg' 같은 상대 경로: public 폴더의 이미지 → 배포 경로(/my-portfolio/)를 앞에 붙임
 * - thum.io 주소(https://image.thum.io/get/{사이트 주소}): 크기·자르기 옵션을 끼워 넣어 가벼운 4:3 이미지로
 * - 그 밖의 주소: 그대로 사용
 *
 * @param {string|null} thumbnailUrl - DB 에 저장된 썸네일 주소
 * @param {number} [width=800] - thum.io 이미지일 때 요청할 너비(px)
 * @returns {string} 화면에 쓸 이미지 주소
 *
 * Example usage:
 * getThumbnailSrc('thumbnails/pace.jpg')                          // '/my-portfolio/thumbnails/pace.jpg'
 * getThumbnailSrc('https://image.thum.io/get/https://example.com', 800)
 */
export function getThumbnailSrc(thumbnailUrl, width = 800) {
  if (!thumbnailUrl) return '';

  if (!ABSOLUTE_URL_PATTERN.test(thumbnailUrl) && !thumbnailUrl.startsWith('/')) {
    return `${import.meta.env.BASE_URL}${thumbnailUrl}`;
  }

  if (!thumbnailUrl.startsWith(THUM_PREFIX)) return thumbnailUrl;

  const targetUrl = thumbnailUrl.slice(THUM_PREFIX.length);
  return `${THUM_PREFIX}width/${width}/crop/${CROP_HEIGHT}/noanimate/${targetUrl}`;
}
