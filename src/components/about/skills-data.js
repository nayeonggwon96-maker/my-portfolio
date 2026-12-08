/**
 * ✏️ About Me 스킬 데이터
 *
 * skill 한 개의 모양:
 *   { id, icon, name, level, category, isMain }
 *   - icon: 로고 이름 — skill-logos.js 의 키(html5, figma …) 또는 photoshop · illustrator · uiux
 *           (skill-icon.jsx 에서 실제 로고로 그립니다)
 *   - level: 숙련도 0~100 (%)
 *   - category: SKILL_CATEGORIES 의 이름 (카테고리마다 색이 다릅니다)
 *   - isMain: 메인 스킬 여부 — Home 에 대표 스킬로 보여줄 때 사용합니다.
 */

/** 카테고리별 색 (밝은 · 어두운 화면 모두에서 잘 보이는 중간 밝기) */
export const SKILL_CATEGORIES = {
  Frontend: { label: 'Frontend', color: '#FF5FA2' },
  Framework: { label: 'Framework', color: '#7B6CF6' },
  Design: { label: 'Design', color: '#F2A23A' },
  Backend: { label: 'Backend', color: '#22A86B' },
  Tools: { label: '도구 & 기타', color: '#3B9EDB' },
};

/** 기본 스킬 */
export const skillsData = [
  { id: 1, icon: 'html5', name: 'HTML', level: 60, category: 'Frontend', isMain: true },
  { id: 2, icon: 'css', name: 'CSS', level: 65, category: 'Frontend', isMain: true },
  { id: 3, icon: 'javascript', name: 'JavaScript', level: 60, category: 'Frontend', isMain: false },
  { id: 4, icon: 'react', name: 'React', level: 60, category: 'Framework', isMain: true },
  { id: 5, icon: 'figma', name: 'Figma', level: 80, category: 'Design', isMain: true },
  { id: 6, icon: 'photoshop', name: 'Photoshop', level: 80, category: 'Design', isMain: true },
  { id: 7, icon: 'illustrator', name: 'Illustrator', level: 80, category: 'Design', isMain: false },
  { id: 8, icon: 'uiux', name: 'UI/UX Design', level: 75, category: 'Design', isMain: true },
];

/**
 * '스킬 추가' 창에서 고를 수 있는 기술
 * level 은 추가할 때 슬라이더로 정하고, 여기 값은 처음 슬라이더 위치입니다.
 */
export const ADDABLE_SKILLS = [
  { key: 'vue', icon: 'vuedotjs', name: 'Vue.js', category: 'Frontend', level: 40 },
  { key: 'angular', icon: 'angular', name: 'Angular', category: 'Frontend', level: 40 },
  { key: 'typescript', icon: 'typescript', name: 'TypeScript', category: 'Frontend', level: 40 },
  { key: 'nodejs', icon: 'nodedotjs', name: 'Node.js', category: 'Backend', level: 40 },
  { key: 'python', icon: 'python', name: 'Python', category: 'Backend', level: 40 },
  { key: 'java', icon: 'java', name: 'Java', category: 'Backend', level: 40 },
  { key: 'git', icon: 'git', name: 'Git', category: 'Tools', level: 50 },
  { key: 'react-native', icon: 'react-native', name: 'React Native', category: 'Tools', level: 40 },
  { key: 'mongodb', icon: 'mongodb', name: 'MongoDB', category: 'Tools', level: 40 },
];

/* ───────── Home 연동용 도우미 ───────── */

/**
 * 숙련도 높은 순으로 정렬한 새 배열을 돌려줍니다. (숙련도가 같으면 원래 순서 유지)
 * @param {Array<{ level: number }>} skills
 * @returns {Array<object>}
 *
 * Example usage:
 * sortByLevel(skillsData) // Figma(80), Photoshop(80), Illustrator(80), UI/UX Design(75), …
 */
export function sortByLevel(skills) {
  return [...skills].sort((a, b) => b.level - a.level);
}

/**
 * 숙련도 상위 N개를 돌려줍니다.
 * @param {Array<{ level: number }>} skills
 * @param {number} count - 고를 개수
 * @returns {Array<object>}
 *
 * Example usage:
 * getTopSkills(skillsData, 3) // Figma, Photoshop, Illustrator
 */
export function getTopSkills(skills, count) {
  return sortByLevel(skills).slice(0, Math.max(0, count));
}

/**
 * 메인 스킬(isMain: true)만 숙련도 순으로 돌려줍니다. count 를 주면 그 개수까지만.
 * @param {Array<{ level: number, isMain?: boolean }>} skills
 * @param {number} [count]
 * @returns {Array<object>}
 *
 * Example usage:
 * getMainSkills(skillsData, 4) // Home 에 대표 스킬 4개
 */
export function getMainSkills(skills, count) {
  const mainSkills = sortByLevel(skills.filter((skill) => skill.isMain));
  return count === undefined ? mainSkills : mainSkills.slice(0, Math.max(0, count));
}
