import { createContext } from 'react';
import { aboutMeData } from '../components/about/about-me-data';
import { getTopSkills, skillsData } from '../components/about/skills-data';

/**
 * 포트폴리오 데이터 공유용 Context 3개
 * 하나로 합치면 값이 바뀔 때마다 모든 사용처가 다시 그려지므로 역할별로 나눴습니다.
 *
 * - PortfolioDataContext: aboutMeData 원본 { basicInfo, sections, skills } — About 탭에서 사용
 * - PortfolioActionsContext: 수정 함수 모음 — 한 번 만들고 바뀌지 않아서, 수정 버튼만 있는 컴포넌트는 다시 그려지지 않습니다.
 * - HomeDataContext: Home 탭용 요약 데이터 — sections · skills · basicInfo 가 실제로 바뀔 때만 새로 만듭니다.
 */
export const PortfolioDataContext = createContext(null);
export const PortfolioActionsContext = createContext(null);
export const HomeDataContext = createContext(null);

/** Home 에 보여줄 상위 스킬 개수 */
export const HOME_SKILL_COUNT = 4;
/** Home 요약 글자 수 */
export const SUMMARY_LENGTH = 100;

/** 처음 데이터 (about-me-data.js + skills-data.js) — Supabase 에서 받기 전 · '처음 내용으로 되돌리기'에 사용 */
export const initialAboutMeData = {
  basicInfo: aboutMeData.basicInfo,
  sections: aboutMeData.sections,
  skills: skillsData,
};

/**
 * 긴 글을 length 글자까지 자르고, 잘랐을 때만 '…' 를 붙입니다.
 * @param {string} text
 * @param {number} length
 * @returns {string}
 *
 * Example usage:
 * summarize('안녕하세요', 3) // '안녕하…'
 */
export function summarize(text, length = SUMMARY_LENGTH) {
  const trimmed = text.trim();
  return trimmed.length > length ? `${trimmed.slice(0, length).trimEnd()}…` : trimmed;
}

/**
 * Home 탭용 데이터를 만듭니다.
 * @param {{ basicInfo: object, sections: Array<object>, skills: Array<object> }} data
 * @returns {{ content: Array<object>, skills: Array<object>, basicInfo: object }}
 *   - content: showInHome 섹션만 { id, title, content, summary }
 *   - skills: 숙련도 상위 4개 (원본 배열은 건드리지 않습니다)
 */
export function buildHomeData({ basicInfo, sections, skills }) {
  return {
    content: sections
      .filter((section) => section.showInHome)
      .map((section) => ({ id: section.id, title: section.title, content: section.content, summary: summarize(section.content) })),
    skills: getTopSkills(skills, HOME_SKILL_COUNT),
    basicInfo,
  };
}
