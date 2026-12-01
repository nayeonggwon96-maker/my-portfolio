/** image.thum.io 썸네일 API 주소의 앞부분 */
const THUM_PREFIX = 'https://image.thum.io/get/';

/**
 * 1200px 너비 화면을 캡처한 뒤 위에서 900px 만 잘라내면 정확히 4:3 비율이 됩니다.
 * (기본 썸네일은 600x600 GIF ~115KB, 옵션 적용 시 PNG ~20KB 로 훨씬 가볍고 빠릅니다.)
 */
const CROP_HEIGHT = 900;

/**
 * DB 의 thumbnail_url(https://image.thum.io/get/{detail_url})에
 * 크기·자르기 옵션을 끼워 넣어 화면에 맞는 가벼운 4:3 이미지 주소를 만듭니다.
 *
 * @param {string|null} thumbnailUrl - DB 에 저장된 썸네일 주소
 * @param {number} [width=800] - 결과 이미지 너비(px)
 * @returns {string} 최적화된 이미지 주소 (thum.io 주소가 아니면 그대로 반환)
 *
 * Example usage:
 * getThumbnailSrc('https://image.thum.io/get/https://example.com', 800)
 */
export function getThumbnailSrc(thumbnailUrl, width = 800) {
  if (!thumbnailUrl) return '';
  if (!thumbnailUrl.startsWith(THUM_PREFIX)) return thumbnailUrl;

  const targetUrl = thumbnailUrl.slice(THUM_PREFIX.length);
  return `${THUM_PREFIX}width/${width}/crop/${CROP_HEIGHT}/noanimate/${targetUrl}`;
}
