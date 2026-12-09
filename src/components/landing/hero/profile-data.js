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
  /** Hero 임팩트 헤드라인 (두 줄, 두 번째 줄은 외곽선 글씨로 강조) */
  headline: ['I DESIGN', 'I BUILD'],
  /**
   * Hero 두 번째 줄 마지막 단어 자리에 번갈아 나타나는 단어 (첫 단어는 headline 두 번째 줄의 마지막 단어와 같게)
   * 하나만 두면 바뀌지 않습니다.
   */
  rotatingWords: ['BUILD', 'CODE', 'SHIP'],
  /** Hero 한 줄 소개 */
  tagline: '보이는 것부터 작동하는 것까지, 디자인한 화면을 직접 코드로 완성하는 웹디자이너예요.',
  /** Hero 아래에 흐르는 키워드 */
  keywords: ['Web Design', 'UI Design', 'Interaction', 'Design System', 'Typography', 'React', 'Supabase', 'Responsive'],
  /** Hero 증거 줄에 보여줄 실제 사용 기술 */
  stack: ['React', 'Supabase', 'MUI', 'Figma'],
  /** ✏️ 이력서 PDF 주소 (public 폴더에 resume.pdf 를 넣고 'resume.pdf' 로 적으면 Hero 에 '이력서' 버튼이 생깁니다) */
  resume: '',

  /** ✏️ 취미 · 관심사 (예: ['전시 보기', '폰트 수집', '러닝']) */
  interests: [],
  /** ✏️ 성장 목표 (예: [{ term: '1년', goal: '…' }, { term: '3년', goal: '…' }]) */
  goals: [],
};

/** 핵심 가치 3가지 (기획서: Look · Work · Talk) */
export const VALUES = [
  { id: 'look', title: 'Look', ko: '보기 좋게', text: '여백 1px까지 이유가 있는 화면을 만들어요.', proof: '디자인 시스템을 직접 정의하고 지켜요' },
  { id: 'work', title: 'Work', ko: '작동하게', text: '시안에서 멈추지 않고 실제로 돌아가는 화면까지 만들어요.', proof: '배포한 서비스로 증명해요' },
  { id: 'talk', title: 'Talk', ko: '함께', text: '피드백을 받고 고치는 과정을 즐겨요.', proof: '방명록으로 직접 의견을 받아요' },
];

/**
 * ✏️ About 시작 화면(ABOUT ME 가 갈라지며 펼쳐지는 카드)의 3 · 4번째 카드
 * 1 · 2번째 카드(나의 개발 스토리 · 개발 철학)는 About 탭의 내용을 그대로 가져옵니다.
 */
export const ABOUT_EXTRA_CARDS = [
  { id: 'process', title: '작업 방식', unit: 'Process', text: '디자인 시스템을 먼저 정하고, 시안을 직접 코드로 옮겨 배포까지 끝까지 마무리해요.' },
  { id: 'next', title: '앞으로의 목표', unit: 'Next', text: '사용자의 반응을 직접 확인하며, 더 쓰기 편한 화면을 만드는 웹디자이너로 성장하고 싶어요.' },
];

/**
 * ✏️ Home About 의 'Now' — 요즘 나의 상태 (프로필 카드 오른쪽)
 * status 를 빈 문자열('')로 두면 상태 표시가 사라집니다.
 */
export const NOW = {
  status: 'Open to work',
  items: [
    { id: 'doing', label: 'Currently', text: '이 포트폴리오를 직접 디자인하고, React 로 한 화면씩 만들고 있어요.' },
    { id: 'learning', label: 'Learning', text: 'Supabase 로 로그인 · 데이터 저장까지 되는 실제 서비스를 만드는 법을 배우고 있어요.' },
    { id: 'looking', label: 'Looking for', text: '디자인부터 화면 구현까지 함께할 웹디자이너 · UI 디자이너 신입 자리를 찾고 있어요.' },
  ],
};
