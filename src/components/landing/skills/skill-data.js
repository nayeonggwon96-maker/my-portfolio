/**
 * 숙련도 기준 (기획서: 퍼센트 대신 '무엇을 해 봤는지'로 정합니다)
 */
export const LEVELS = [
  { level: 1, name: 'Learn', text: '기본 개념을 알고 코드를 읽을 수 있어요' },
  { level: 2, name: 'Build', text: 'AI와 함께 기능을 만들고 고칠 수 있어요' },
  { level: 3, name: 'Ship', text: 'AI와 함께 만든 화면을 실제로 배포하고 다듬어 봤어요' },
  { level: 4, name: 'Guide', text: '구조를 설계하고 다른 사람에게 설명할 수 있어요' },
];

/**
 * ✏️ 주력 기술 5개
 * - level: 위 LEVELS 의 단계 (기획서 제안값 — 직접 판단해서 바꿔 주세요)
 * - match: 프로젝트의 tech_stack 에 이 이름 중 하나가 있으면 '이 기술을 쓴 프로젝트'로 셉니다.
 *   React 로 만든 화면은 HTML · CSS · JavaScript 도 함께 쓰므로 React 를 함께 넣었어요.
 */
export const SKILLS = [
  { id: 'html', name: 'HTML', level: 3, match: ['HTML', 'HTML5', 'React'] },
  { id: 'css', name: 'CSS', level: 3, match: ['CSS', 'CSS3', 'Sass', 'MUI', 'React'] },
  { id: 'javascript', name: 'JavaScript', level: 3, match: ['JavaScript', 'TypeScript', 'React'] },
  { id: 'react', name: 'React', level: 3, match: ['React'] },
  { id: 'nodejs', name: 'Node.js', level: 1, match: ['Node.js', 'Node', 'Express'] },
];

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
