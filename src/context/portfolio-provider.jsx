import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  HomeDataContext, PortfolioActionsContext, PortfolioDataContext, buildHomeData, initialAboutMeData,
} from './portfolio-context';

/** 수정한 내용을 이 브라우저에 저장하는 키 (데이터 모양이 바뀌면 v 를 올려 예전 값을 버립니다) */
const STORAGE_KEY = 'portfolio-about-me-v1';

/**
 * 이 브라우저에 저장된 수정본을 읽습니다. 없거나 모양이 다르면 처음 데이터를 씁니다.
 * @returns {object}
 */
function loadSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.basicInfo && Array.isArray(saved.sections) && Array.isArray(saved.skills)) return saved;
  } catch {
    // 저장된 값이 깨졌으면 무시합니다.
  }
  return initialAboutMeData;
}

/**
 * PortfolioProvider 컴포넌트
 * About Me 데이터를 앱 전체에서 함께 쓰도록 감싸 줍니다.
 * About 탭에서 수정하면 같은 state 를 보는 Home 탭에 바로 반영됩니다.
 * 수정본은 이 브라우저(localStorage)에만 저장되고, '처음 내용으로 되돌리기'로 지울 수 있습니다.
 *
 * Props:
 * @param {React.ReactNode} children - 감쌀 앱 [Required]
 *
 * Example usage:
 * <PortfolioProvider><App /></PortfolioProvider>
 */
function PortfolioProvider({ children }) {
  const [aboutMeData, setAboutMeData] = useState(loadSaved);
  const [isEdited, setIsEdited] = useState(() => localStorage.getItem(STORAGE_KEY) !== null);

  // 수정했을 때만 저장합니다. (처음 데이터는 저장하지 않아서, 코드의 기본 문구를 바꾸면 그대로 반영돼요)
  useEffect(() => {
    if (isEdited) localStorage.setItem(STORAGE_KEY, JSON.stringify(aboutMeData));
  }, [aboutMeData, isEdited]);

  /** 수정 함수 — setState 를 감싸서 '수정됨' 표시도 함께 합니다. */
  const edit = useCallback((updater) => {
    setIsEdited(true);
    setAboutMeData(updater);
  }, []);

  // 수정 함수 모음은 한 번만 만듭니다. (이걸 쓰는 컴포넌트가 불필요하게 다시 그려지지 않도록)
  const actions = useMemo(() => ({
    setAboutMeData: edit,
    updateSection: (id, patch) => edit((current) => ({
      ...current,
      sections: current.sections.map((section) => (section.id === id ? { ...section, ...patch } : section)),
    })),
    updateSkill: (id, patch) => edit((current) => ({
      ...current,
      skills: current.skills.map((skill) => (skill.id === id ? { ...skill, ...patch } : skill)),
    })),
    addSkill: (skill) => edit((current) => ({
      ...current,
      skills: [...current.skills, { ...skill, id: Math.max(0, ...current.skills.map((item) => item.id)) + 1 }],
    })),
    resetAboutMe: () => {
      localStorage.removeItem(STORAGE_KEY);
      setIsEdited(false);
      setAboutMeData(initialAboutMeData);
    },
  }), [edit]);

  // Home 용 데이터: 세 값 중 하나라도 바뀔 때만 다시 계산합니다.
  const { basicInfo, sections, skills } = aboutMeData;
  const homeData = useMemo(() => buildHomeData({ basicInfo, sections, skills }), [basicInfo, sections, skills]);
  const getHomeData = useCallback(() => homeData, [homeData]);

  const dataValue = useMemo(() => ({ aboutMeData, isEdited, getHomeData }), [aboutMeData, isEdited, getHomeData]);

  return (
    <PortfolioActionsContext.Provider value={ actions }>
      <PortfolioDataContext.Provider value={ dataValue }>
        <HomeDataContext.Provider value={ homeData }>
          { children }
        </HomeDataContext.Provider>
      </PortfolioDataContext.Provider>
    </PortfolioActionsContext.Provider>
  );
}

export default PortfolioProvider;
