import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import GitHubIcon from '@mui/icons-material/GitHub';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';

/**
 * ✏️ 연락처 정보 — 화면에 공개되는 값입니다.
 * href 가 있으면 클릭 시 메일 앱이 열립니다.
 */
export const CONTACT_ITEMS = [
  { id: 'email', label: 'EMAIL', value: 'nayeonggwon96@gmail.com', href: 'mailto:nayeonggwon96@gmail.com', tint: 'var(--note-pink)', Icon: EmailOutlinedIcon },
  { id: 'location', label: 'LOCATION', value: 'Seoul, Korea', tint: 'var(--note-mint)', Icon: PlaceOutlinedIcon },
];

/**
 * ✏️ SNS 링크 — 계정이 생기면 같은 형식으로 한 줄씩 추가하세요.
 * name: Contact 화면에 보이는 이름 · handle: 계정 이름
 */
export const SNS_LINKS = [
  { id: 'github', label: 'GITHUB', name: 'GitHub', handle: '@nayeonggwon96-maker', href: 'https://github.com/nayeonggwon96-maker', tint: 'var(--note-pink)', Icon: GitHubIcon },
];

/** 방명록 '오늘의 기분'에서 고를 수 있는 이모지 (첫 번째가 기본 선택) */
export const EMOJI_OPTIONS = ['😊', '🥰', '😆', '😎', '🤩', '😌', '🤔', '😴'];

/** 방명록 나이대 선택지 (DB 의 age_group 체크 조건과 같아야 합니다) */
export const AGE_GROUPS = ['10대', '20대', '30대', '40대', '50대 이상'];

/** 사진 최대 용량 (DB Storage 버킷 제한과 동일: 5MB) */
export const MAX_PHOTO_SIZE = 5 * 1024 * 1024;
