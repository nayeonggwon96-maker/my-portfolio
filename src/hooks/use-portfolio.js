import { useContext } from 'react';
import { HomeDataContext, PortfolioActionsContext, PortfolioDataContext } from '../context/portfolio-context';

/**
 * Context 값을 꺼내고, Provider 밖에서 쓰면 바로 알려 줍니다.
 * @param {React.Context} context
 * @param {string} name
 */
function useRequiredContext(context, name) {
  const value = useContext(context);
  if (value === null) throw new Error(`${name} 은 <PortfolioProvider> 안에서만 쓸 수 있어요.`);
  return value;
}

/**
 * About Me 원본 데이터 + 수정 함수 (About 탭용)
 * @returns {{ aboutMeData: object, user: object|null, isAdmin: boolean, saveStatus: string, saveError: string,
 *   getHomeData: () => object, setAboutMeData: Function, updateSection: Function, updateSkill: Function,
 *   addSkill: Function, resetAboutMe: Function, retrySave: Function, signIn: Function, signOut: Function }}
 *
 * Example usage:
 * const { aboutMeData, updateSection } = usePortfolio();
 */
export function usePortfolio() {
  return { ...useRequiredContext(PortfolioDataContext, 'usePortfolio'), ...useRequiredContext(PortfolioActionsContext, 'usePortfolio') };
}

/**
 * 수정 함수만 (값이 바뀌지 않아서, 이 훅만 쓰는 컴포넌트는 데이터가 바뀌어도 다시 그려지지 않습니다)
 *
 * Example usage:
 * const { updateSkill } = usePortfolioActions();
 */
export function usePortfolioActions() {
  return useRequiredContext(PortfolioActionsContext, 'usePortfolioActions');
}

/**
 * Home 탭용 요약 데이터 { content, skills, basicInfo }
 *
 * Example usage:
 * const { content, skills } = useHomeData();
 */
export function useHomeData() {
  return useRequiredContext(HomeDataContext, 'useHomeData');
}
