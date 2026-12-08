import { createClient } from '@supabase/supabase-js';

/**
 * Supabase 클라이언트
 * 접속 정보는 프로젝트 루트의 .env 파일(VITE_ 로 시작하는 변수)에서 읽어옵니다.
 * 로그인은 About Me 를 고치는 관리자만 씁니다. (이메일 + 비밀번호)
 * storageKey 를 따로 정한 이유: 같은 주소(github.io)의 다른 앱(mini_sns)도 같은 Supabase 프로젝트를 써서,
 * 기본 키를 쓰면 두 앱의 로그인 상태가 섞입니다.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storageKey: 'portfolio-admin-auth',
    // HashRouter 주소의 # 를 로그인 토큰으로 읽지 않도록
    detectSessionInUrl: false,
  },
});

/** About Me 데이터 테이블 (한 줄짜리, id = 1) */
export const ABOUT_ME_TABLE = 'portfolio_about_me';
/** About Me 를 고칠 수 있는 관리자 목록 테이블 */
export const ADMINS_TABLE = 'portfolio_admins';

/** 방명록 사진이 저장되는 Storage 버킷 이름 */
export const GUESTBOOK_PHOTO_BUCKET = 'guestbook-photos';
