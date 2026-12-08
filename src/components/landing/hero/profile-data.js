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
  keywords: ['Web Design', 'UI Design', 'Interaction', 'Design System', 'Typography', 'React', 'Responsive'],

  /** About 큰 문장 */
  statement: '디자인이 화면 위에서 실제로 작동할 때까지 책임집니다.',
  /**
   * ✏️ About 시작 스토리 (기획서의 문장 틀: 계기 → 전환점 → 지금)
   * 예: ['[계기]를 계기로 디자인을 시작했어요.', '[전환점]을 겪으며 …', '지금은 …']
   */
  story: [],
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
