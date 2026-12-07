import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../utils/supabase-client';
import { LOCAL_IMAGES } from '../components/projects/local-thumbnails';

/** 화면에 필요한 컬럼만 요청합니다. (select('*') 보다 응답이 가볍습니다) */
const COLUMNS = [
  'id',
  'title',
  'description',
  'long_description',
  'tech_stack',
  'category',
  'period',
  'contribution',
  'features',
  'detail_url',
  'github_url',
  'thumbnail_url',
].join(', ');

const LOAD_ERROR_MESSAGE = '프로젝트를 불러오지 못했어요. 잠시 후 다시 시도해주세요.';

/**
 * 한 번 불러온 목록은 메모리에 보관해서
 * 목록 ↔ 상세 페이지를 오갈 때 다시 요청하지 않습니다.
 */
let cachedProjects = null;
let pendingRequest = null;

/**
 * 게시된 프로젝트를 표시 순서대로 불러옵니다.
 * 동시에 여러 곳에서 호출해도 실제 요청은 한 번만 보냅니다.
 * @returns {Promise<Array<object>>}
 */
function loadProjects() {
  if (cachedProjects) return Promise.resolve(cachedProjects);

  if (!pendingRequest) {
    pendingRequest = supabase
      .from('projects')
      .select(COLUMNS)
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .then(({ data, error }) => {
        pendingRequest = null;
        if (error) throw error;
        // 직접 캡처한 이미지가 있으면 자동 캡처 주소 대신 사용합니다.
        // cover_url: 세로형 커버 이미지 (없으면 thumbnail_url 을 대신 사용)
        cachedProjects = data.map((project) => {
          const localImages = LOCAL_IMAGES[project.id];
          const thumbnailUrl = localImages?.thumbnail ?? project.thumbnail_url;
          return {
            ...project,
            thumbnail_url: thumbnailUrl,
            cover_url: localImages?.cover ?? thumbnailUrl,
          };
        });
        return cachedProjects;
      });
  }

  return pendingRequest;
}

/**
 * useProjects 훅
 * Projects 탭에 표시할 프로젝트 목록을 Supabase 에서 불러옵니다.
 *
 * @returns {{
 *   projects: Array<object>,
 *   isLoading: boolean,
 *   loadError: string,
 *   reload: () => void,
 * }}
 *
 * Example usage:
 * const { projects, isLoading, loadError, reload } = useProjects();
 */
export function useProjects() {
  const [projects, setProjects] = useState(() => cachedProjects ?? []);
  const [isLoading, setIsLoading] = useState(() => !cachedProjects);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (cachedProjects) return undefined;

    let isIgnored = false;
    loadProjects()
      .then((data) => {
        if (isIgnored) return;
        setProjects(data);
        setLoadError('');
      })
      .catch(() => {
        if (!isIgnored) setLoadError(LOAD_ERROR_MESSAGE);
      })
      .finally(() => {
        if (!isIgnored) setIsLoading(false);
      });

    // 화면을 떠난 뒤 늦게 도착한 응답은 무시합니다.
    return () => {
      isIgnored = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setIsLoading(true);
    setLoadError('');
    setAttempt((count) => count + 1);
  }, []);

  return { projects, isLoading, loadError, reload };
}

/**
 * useProject 훅
 * id 에 해당하는 프로젝트 한 개와, 목록에서 그다음 프로젝트를 돌려줍니다. (목록 캐시 재사용)
 * 마지막 프로젝트의 다음은 첫 번째 프로젝트입니다. 프로젝트가 1개뿐이면 nextProject 는 없습니다.
 *
 * @param {string|number} id - 프로젝트 id
 * @returns {{
 *   project: object|undefined,
 *   nextProject: object|undefined,
 *   isLoading: boolean,
 *   loadError: string,
 *   reload: () => void,
 * }}
 *
 * Example usage:
 * const { project, nextProject, isLoading } = useProject(projectId);
 */
export function useProject(id) {
  const { projects, isLoading, loadError, reload } = useProjects();
  const index = projects.findIndex((item) => String(item.id) === String(id));
  const project = index >= 0 ? projects[index] : undefined;
  const nextProject = index >= 0 && projects.length > 1
    ? projects[(index + 1) % projects.length]
    : undefined;
  return { project, nextProject, isLoading, loadError, reload };
}
