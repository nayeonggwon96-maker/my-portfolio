/**
 * 숙련도 기준 (퍼센트 대신 '무엇을 해 봤는지'로 정합니다)
 */
export const LEVELS = [
  { level: 1, name: 'Learn', text: '기본 기능을 익혀 따라 만들 수 있어요' },
  { level: 2, name: 'Make', text: '혼자 시안을 처음부터 끝까지 완성할 수 있어요' },
  { level: 3, name: 'Ship', text: '실제 서비스 화면에 써서 배포까지 해 봤어요' },
  { level: 4, name: 'Guide', text: '규칙을 정리하고 다른 사람에게 설명할 수 있어요' },
];

/**
 * ✏️ 디자인 도구 (Skills 섹션의 큰 줄)
 * - level: 위 LEVELS 의 단계 (제안값 — 직접 판단해서 바꿔 주세요)
 * - use: 이 도구로 주로 하는 일
 */
export const DESIGN_SKILLS = [
  { id: 'figma', name: 'Figma', level: 3, use: '와이어프레임 · UI 시안 · 디자인 시스템' },
  { id: 'photoshop', name: 'Photoshop', level: 3, use: '사진 보정 · 합성 · 배너' },
  { id: 'illustrator', name: 'Illustrator', level: 2, use: '아이콘 · 로고 · 일러스트' },
  { id: 'uiux', name: 'UI/UX', level: 2, use: '사용자 흐름 · 화면 구조 설계' },
];

/**
 * ✏️ AI와 함께 구현할 때 쓰는 기술 (Skills 섹션 아래 작은 줄)
 * - match: 프로젝트의 tech_stack 에 이 이름 중 하나가 있으면 '이 기술을 쓴 프로젝트'로 셉니다.
 *   React 로 만든 화면은 HTML · CSS · JavaScript 도 함께 쓰므로 React 를 함께 넣었어요.
 */
export const BUILD_SKILLS = [
  { id: 'html', name: 'HTML', match: ['HTML', 'HTML5', 'React'] },
  { id: 'css', name: 'CSS', match: ['CSS', 'CSS3', 'Sass', 'MUI', 'React'] },
  { id: 'javascript', name: 'JavaScript', match: ['JavaScript', 'TypeScript', 'React'] },
  { id: 'react', name: 'React', match: ['React'] },
];

/** Projects 페이지의 ?tech= 필터에 쓰는 기술 (프로젝트와 연결되는 것만) */
export const SKILLS = BUILD_SKILLS;

/**
 * 해당 기술을 쓴 프로젝트만 골라냅니다.
 * @param {{ match: string[] }} skill
 * @param {Array<{ tech_stack?: string[] }>} projects
 * @returns {Array<object>}
 */
export function projectsForSkill(skill, projects) {
  const names = skill.match.map((name) => name.toLowerCase());
  return projects.filter((project) => project.tech_stack?.some((tech) => names.includes(tech.toLowerCase())));
}

/**
 * 단계 번호로 숙련도 정보를 찾습니다.
 * @param {number} level
 * @returns {{ level: number, name: string, text: string } | undefined}
 */
export function findLevel(level) {
  return LEVELS.find((item) => item.level === level);
}
