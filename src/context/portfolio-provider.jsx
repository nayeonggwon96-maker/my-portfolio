import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  HomeDataContext, PortfolioActionsContext, PortfolioDataContext, buildHomeData, initialAboutMeData,
} from './portfolio-context';
import { ABOUT_ME_TABLE, ADMINS_TABLE, supabase } from '../utils/supabase-client';

/** 마지막으로 받은 DB 내용을 저장해 두는 키 (다음 방문 때 기다리지 않고 바로 보여주기 위해) */
const CACHE_KEY = 'portfolio-about-me-cache';
/** 예전 버전에서 이 브라우저에만 저장하던 키 — 이제 쓰지 않으므로 지웁니다. */
const LEGACY_KEY = 'portfolio-about-me-v1';
/** 마지막 수정 후 이만큼(ms) 조용하면 Supabase 에 저장합니다. (슬라이더를 끄는 동안 매번 저장하지 않도록) */
const SAVE_DELAY = 700;

/**
 * 받은 값이 { basicInfo, sections, skills } 모양인지 확인합니다.
 * @param {unknown} value
 * @returns {boolean}
 */
function isAboutMeData(value) {
  return Boolean(value?.basicInfo) && Array.isArray(value.sections) && Array.isArray(value.skills);
}

/**
 * 캐시해 둔 DB 내용을 읽습니다. 없으면 코드의 처음 데이터를 씁니다.
 * @returns {object}
 */
function loadCached() {
  try {
    localStorage.removeItem(LEGACY_KEY);
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (isAboutMeData(cached)) return cached;
  } catch {
    // 캐시가 깨졌으면 무시합니다.
  }
  return initialAboutMeData;
}

/**
 * PortfolioProvider 컴포넌트
 * About Me 데이터를 앱 전체에서 함께 쓰도록 감싸 줍니다.
 * - 읽기: 누구나 Supabase(portfolio_about_me)에서 최신 내용을 받습니다.
 * - 수정: portfolio_admins 에 등록된 관리자만, 로그인한 상태에서 고칠 수 있습니다.
 *   고치면 화면(About · Home)에 바로 반영되고, 0.7초 뒤 Supabase 에 자동 저장되어 모든 방문자에게 보입니다.
 *
 * Props:
 * @param {React.ReactNode} children - 감쌀 앱 [Required]
 *
 * Example usage:
 * <PortfolioProvider><App /></PortfolioProvider>
 */
function PortfolioProvider({ children }) {
  const [aboutMeData, setAboutMeData] = useState(loadCached);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  /** 'idle' | 'saving' | 'saved' | 'error' */
  const [saveStatus, setSaveStatus] = useState('idle');
  const [saveError, setSaveError] = useState('');

  const isAdminRef = useRef(false);
  const isDirtyRef = useRef(false);
  const latestRef = useRef(aboutMeData);

  // 저장 함수가 항상 최신 내용을 보도록 (렌더가 끝난 뒤 갱신)
  useEffect(() => {
    latestRef.current = aboutMeData;
  }, [aboutMeData]);

  // 1. 처음 한 번: Supabase 에서 최신 내용 받기
  useEffect(() => {
    let isActive = true;
    supabase.from(ABOUT_ME_TABLE).select('data').eq('id', 1).maybeSingle().then(({ data, error }) => {
      // 받기 전에 관리자가 이미 고치기 시작했다면 덮어쓰지 않습니다.
      if (!isActive || error || !isAboutMeData(data?.data) || isDirtyRef.current) return;
      setAboutMeData(data.data);
      localStorage.setItem(CACHE_KEY, JSON.stringify(data.data));
    });
    return () => { isActive = false; };
  }, []);

  // 2. 로그인 상태 따라가기
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => setUser(session?.user ?? null));
    return () => subscription.unsubscribe();
  }, []);

  // 3. 로그인한 계정이 관리자인지 확인 (RLS 때문에 본인 줄만 보입니다)
  useEffect(() => {
    let isActive = true;
    const apply = (value) => {
      if (!isActive) return;
      isAdminRef.current = value;
      setIsAdmin(value);
    };
    if (!user) {
      apply(false);
    } else {
      supabase.from(ADMINS_TABLE).select('user_id').eq('user_id', user.id).maybeSingle()
        .then(({ data, error }) => apply(!error && Boolean(data)));
    }
    return () => { isActive = false; };
  }, [user]);

  /** 지금 내용을 Supabase 에 저장합니다. */
  const save = useCallback(async () => {
    const data = latestRef.current;
    setSaveStatus('saving');
    const { data: rows, error } = await supabase.from(ABOUT_ME_TABLE).update({ data }).eq('id', 1).select('id');
    // 저장하는 동안 또 고쳤다면, 그 수정의 저장이 따로 예약되어 있으므로 상태만 정리합니다.
    if (latestRef.current !== data) return;
    if (error || !rows?.length) {
      setSaveStatus('error');
      setSaveError(error ? '네트워크 또는 서버 문제로 저장하지 못했어요.' : '이 계정에는 수정 권한이 없어요.');
      return;
    }
    isDirtyRef.current = false;
    setSaveStatus('saved');
    setSaveError('');
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  }, []);

  // 4. 고친 뒤 잠시 조용해지면 저장
  useEffect(() => {
    if (!isDirtyRef.current) return undefined;
    const timer = setTimeout(save, SAVE_DELAY);
    return () => clearTimeout(timer);
  }, [aboutMeData, save]);

  // 저장 전에 창을 닫으려 하면 한 번 물어봅니다.
  useEffect(() => {
    const handleBeforeUnload = (event) => {
      if (isDirtyRef.current) event.preventDefault();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  /** 수정 — 관리자일 때만 반영하고, 저장을 예약합니다. */
  const edit = useCallback((updater) => {
    if (!isAdminRef.current) return;
    isDirtyRef.current = true;
    setSaveStatus('saving');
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
    resetAboutMe: () => edit(initialAboutMeData),
    retrySave: save,
    /**
     * 관리자 로그인
     * @returns {Promise<string>} 실패하면 안내 문구, 성공하면 빈 문자열
     */
    signIn: async (email, password) => {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      return error ? '이메일 또는 비밀번호가 맞지 않아요.' : '';
    },
    signOut: () => supabase.auth.signOut(),
  }), [edit, save]);

  // Home 용 데이터: 세 값 중 하나라도 바뀔 때만 다시 계산합니다.
  const { basicInfo, sections, skills } = aboutMeData;
  const homeData = useMemo(() => buildHomeData({ basicInfo, sections, skills }), [basicInfo, sections, skills]);
  const getHomeData = useCallback(() => homeData, [homeData]);

  const dataValue = useMemo(
    () => ({ aboutMeData, user, isAdmin, saveStatus, saveError, getHomeData }),
    [aboutMeData, user, isAdmin, saveStatus, saveError, getHomeData],
  );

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
