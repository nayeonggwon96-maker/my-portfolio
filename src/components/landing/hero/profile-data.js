/**
 * ✏️ 기본 프로필 — Hero · About · 상단 로고에서 함께 사용합니다.
 * 문구를 바꾸고 싶으면 여기만 고치면 됩니다.
 * 빈 문자열('')이나 빈 배열([])인 항목은 화면에 표시되지 않습니다.
 */
export const PROFILE = {
  /** 한글 이름 */
  nameKo: '권나영',
  /** 영문 이름 */
  nameEn: 'Nayeong Kwon',
  /** 직무 */
  role: 'Web Designer',
  /**
   * Hero 큰 헤드라인 — 세 줄로 엇갈려 배치합니다. (참고: 301lab.com 인트로)
   * 'I ······ DESIGN' / 'THE · [바뀌는 단어]' / '······ THAT WORKS.'
   */
  heroLines: {
    first: ['I', 'DESIGN'],
    second: 'THE',
    third: 'THAT WORKS',
  },
  /** Hero 두 번째 줄 오른쪽에 번갈아 나타나는 단어 (하나만 두면 바뀌지 않습니다) */
  rotatingWords: ['WEB', 'UI', 'UX'],
  /** Hero 한 줄 소개 */
  tagline: '보이는 것부터 작동하는 것까지, 직접 디자인한 화면을 AI와 함께 실제 서비스로 완성하는 웹디자이너예요.',
  /** ✏️ 이력서 PDF 주소 (public 폴더에 resume.pdf 를 넣고 'resume.pdf' 로 적으면 Hero 에 '이력서' 버튼이 생깁니다) */
  resume: '',

  /** ✏️ 취미 · 관심사 (예: ['전시 보기', '폰트 수집', '러닝']) */
  interests: [],
  /** ✏️ 성장 목표 (예: [{ term: '1년', goal: '…' }, { term: '3년', goal: '…' }]) */
  goals: [],
};

/** 핵심 가치 3가지 (기획서: Look · Work · Talk) */
export const VALUES = [
  { id: 'look', title: 'Look', ko: '보기 좋게', phrase: '보기 좋게,', text: '여백 1px까지 이유가 있는 화면을 만들어요.', proof: '디자인 시스템을 직접 정의하고 지켜요' },
  { id: 'work', title: 'Work', ko: '작동하게', phrase: '실제로 작동하게, 그리고', text: '시안에서 멈추지 않고 실제로 돌아가는 화면까지 만들어요.', proof: '배포한 서비스로 증명해요' },
  { id: 'talk', title: 'Talk', ko: '함께', phrase: '함께 이야기하며 만들어요.', text: '피드백을 받고 고치는 과정을 즐겨요.', proof: '방명록으로 직접 의견을 받아요' },
];

/** ✏️ 핵심 가치 문장의 첫머리 — '화면은 Look 보기 좋게, Work 실제로 … ' 처럼 VALUES 의 phrase 와 이어집니다 */
export const VALUES_LEAD = '화면은';

/**
 * ✏️ About 첫 장면 (참고: andlabdesign.com)
 * - keywords: 어두운 화면에 무작위로 하나씩 켜지는 키워드 격자. 한 줄(배열)이 양쪽 정렬로 놓여요.
 * - highlight: 분홍으로 켜지는 키워드
 */
export const ABOUT_INTRO = {
  keywords: [
    ['Web designer', 'Nayeong Kwon'],
    ['Based in Seoul', 'Since 2026'],
    ['Design system', 'Layout', 'Type'],
    ['Photo retouch', 'Curiosity'],
    ['User first', 'Detail'],
    ['Figma', 'AI coding', 'Prototype'],
    ['Sketch', 'Build', 'Ship'],
    ['Feedback', 'Iterate', 'Grow'],
    ['Look', 'Work', 'Talk'],
    ['Pixel', 'Spacing', 'Color'],
    ['From idea', 'To screen'],
    ['Open to work'],
  ],
  highlight: ['Look', 'Work', 'Talk', 'Open to work'],
};

/**
 * ✏️ Home About 의 프로필 — 큰 한 문장(headline) + 'Now' 요즘 나의 상태
 * status 를 빈 문자열('')로 두면 상태 표시가 사라집니다.
 */
export const NOW = {
  status: 'Open to work',
  // 프로필 왼쪽의 큰 한 문장 (lines 는 줄마다, em 은 마지막 회색 기울임 글자)
  headline: { lines: ['디자인한 화면을', 'AI와 함께 실제로 만드는'], em: '신입 웹 디자이너.' },
  items: [
    { id: 'doing', label: 'Currently', text: '이 포트폴리오를 직접 디자인하고, AI와 함께 한 화면씩 실제로 만들고 있어요.' },
    { id: 'learning', label: 'Learning', text: 'AI 도구로 로그인 · 데이터 저장까지 되는 서비스를 만드는 과정을 익히고 있어요.' },
    { id: 'looking', label: 'Looking for', text: '개발을 이해하고 개발자와 가깝게 협업할 웹디자이너 · UI 디자이너 신입 자리를 찾고 있어요.' },
  ],
};

/**
 * ✏️ Hero 바로 다음 장면의 문구 (참고: adcapsule.kr 인트로 다음 섹션)
 * - intro: 처음 가운데에 나타났다가 위로 사라지는 짧은 문장
 * - lines: 세 줄로 엇갈린 큰 문장. strong 은 검정 세리프(끝까지 남는 글자), 나머지는 회색 굵은 글자
 *   indent: 줄의 시작 위치(글자 크기 em 단위, 모바일은 절반). 세 줄 묶음은 항상 화면 가운데에 놓입니다.
 * - outro: 페인트 롤러가 화면을 칠하고 난 뒤 나타나는 문장
 */
export const STATEMENT = {
  intro: '화면 하나를 만들 때도, 그 화면을 쓰는 사람의 하루를 먼저 생각해요.',
  lines: [
    { indent: 0, words: [{ text: 'Ideas', strong: true }, { text: 'INTO' }] },
    { indent: 0.8, words: [{ text: 'SCREENS THAT' }] },
    { indent: 3.4, words: [{ text: 'Really', strong: true }, { text: 'WORK' }] },
  ],
  outro: '그리고 지금도, 매일 한 화면씩 디자인하고 만들어 보고 있어요.',
};
