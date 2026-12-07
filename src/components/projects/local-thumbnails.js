/**
 * ✏️ 직접 캡처한 프로젝트 이미지 (public/thumbnails 폴더)
 * DB 의 thumbnail_url 은 detail_url 로 자동 생성되는 컬럼이라 직접 바꿀 수 없어서,
 * 여기에 등록한 프로젝트는 자동 캡처(thum.io) 대신 이 이미지를 사용합니다.
 *
 * key: projects 테이블의 id
 * - thumbnail: 가로형(4:3) PC 화면 캡처 → 모바일 카드 · 상세 페이지 · 썸네일 띠
 * - cover: 세로형 모바일 화면 캡처 → PC 프로젝트 쇼케이스의 큰 카드
 *
 * 새 프로젝트를 추가하려면 public/thumbnails 에 이미지를 넣고 한 줄 추가하세요.
 */
export const LOCAL_IMAGES = {
  1: { thumbnail: 'thumbnails/pawpaw-community.jpg', cover: 'thumbnails/pawpaw-community-cover.jpg' },
  2: { thumbnail: 'thumbnails/pace.jpg', cover: 'thumbnails/pace-cover.jpg' },
};
