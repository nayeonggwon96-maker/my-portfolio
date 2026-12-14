/**
 * ✏️ About Me 데이터 — About 페이지와 Home 의 About 섹션에서 함께 사용합니다.
 * 문구를 바꾸고 싶으면 여기만 고치면 됩니다.
 *
 * basicInfo: 상단 기본 정보 카드
 *   - photo: public 폴더 기준 이미지 경로 (예: 'profile-character.svg')
 * sections: 콘텐츠 섹션 (About 페이지에서는 탭으로 모두 보여줍니다)
 *   - showInHome: true 면 Home 의 About 섹션에도 함께 보여줍니다.
 */
export const aboutMeData = {
  basicInfo: {
    name: '권나영',
    education: '신라대학교 제약공학과',
    major: '웹 디자이너',
    experience: '신입',
    photo: 'profile-character.svg',
  },
  sections: [
    {
      id: 'dev-story',
      title: '나의 개발 스토리',
      content: '사진 보정 작업을 통해 디자인의 매력을 알게 되었고,\n더 넓은 디자인 분야를 경험하고 싶어 웹 디자인에 도전하게 되었습니다.',
      showInHome: true,
    },
    {
      id: 'philosophy',
      title: '개발 철학',
      content: '사용자의 입장에서 생각하고, 작은 요소 하나까지 세심하게 고민하여\n완성도 높은 디자인을 추구합니다.',
      showInHome: true,
    },
    {
      id: 'personal',
      title: '개인적인 이야기',
      content: '새로운 것을 배우고 다양한 디자인을 탐색하는 것을 좋아합니다.',
      showInHome: false,
    },
  ],
};

/**
 * public 폴더 이미지 경로에 배포 경로(/my-portfolio/)를 붙입니다.
 * @param {string} path - 예: 'profile-character.svg'
 * @returns {string}
 */
export function getPublicAsset(path) {
  return `${import.meta.env.BASE_URL}${path}`;
}
