import { useState } from 'react';
import {
  Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import CloudDoneOutlinedIcon from '@mui/icons-material/CloudDoneOutlined';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import { usePortfolio } from '../../hooks/use-portfolio';
import { primaryButtonSx, secondaryButtonSx } from '../projects/project-button-styles';

/** 입력창 색 (잉크 테두리) */
const fieldSx = {
  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--ink)' },
  '& .MuiInputLabel-root.Mui-focused': { color: 'var(--ink)' },
  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--ink)' },
};

/** 작은 텍스트 버튼 */
const textButtonSx = { color: 'var(--ink)', fontWeight: 700, '&:hover': { bgcolor: 'var(--line)' } };

/**
 * LoginDialog 컴포넌트
 * 관리자 로그인 창 (이메일 + 비밀번호)
 *
 * Props:
 * @param {boolean} isOpen - 열림 여부 [Required]
 * @param {() => void} onClose - 닫기 [Required]
 * @param {(email: string, password: string) => Promise<string>} onSignIn - 로그인 (실패 시 안내 문구) [Required]
 *
 * Example usage:
 * <LoginDialog isOpen={ isOpen } onClose={ close } onSignIn={ signIn } />
 */
function LoginDialog({ isOpen, onClose, onSignIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    const message = await onSignIn(email, password);
    setIsSubmitting(false);
    setError(message);
    if (!message) {
      setPassword('');
      onClose();
    }
  };

  return (
    <Dialog
      open={ isOpen }
      onClose={ onClose }
      fullWidth
      maxWidth="xs"
      slotProps={{ paper: { sx: { bgcolor: 'var(--paper)', color: 'var(--ink)', border: '1px solid var(--ink)', borderRadius: '4px' } } }}
    >
      <Box component="form" onSubmit={ handleSubmit }>
      <DialogTitle sx={{ fontWeight: 800 }}>관리자 로그인</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2, pt: '8px !important' }}>
        <Typography sx={{ fontSize: '0.9rem', color: 'var(--graphite)' }}>
          About Me 를 수정할 수 있는 관리자 계정으로 로그인해 주세요.
        </Typography>
        <TextField label="이메일" type="email" autoComplete="username" required value={ email } onChange={ (event) => setEmail(event.target.value) } sx={ fieldSx } />
        <TextField label="비밀번호" type="password" autoComplete="current-password" required value={ password } onChange={ (event) => setPassword(event.target.value) } sx={ fieldSx } />
        { error && <Alert severity="error" sx={{ py: 0 }}>{ error }</Alert> }
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={ onClose } sx={ secondaryButtonSx }>취소</Button>
        <Button type="submit" disabled={ isSubmitting } sx={ primaryButtonSx }>
          { isSubmitting ? '확인 중…' : '로그인' }
        </Button>
      </DialogActions>
      </Box>
    </Dialog>
  );
}

/**
 * SaveStatus 컴포넌트
 * Supabase 저장 상태 표시 (저장 중 / 저장됨 / 저장 실패 + 다시 시도)
 *
 * Props:
 * @param {'idle'|'saving'|'saved'|'error'} status - 저장 상태 [Required]
 * @param {string} error - 실패 안내 문구 [Required]
 * @param {() => void} onRetry - 다시 저장 [Required]
 *
 * Example usage:
 * <SaveStatus status="saved" error="" onRetry={ retry } />
 */
function SaveStatus({ status, error, onRetry }) {
  const itemSx = { display: 'inline-flex', alignItems: 'center', gap: 0.75, fontSize: '0.9rem' };

  if (status === 'saving') {
    return <Box role="status" sx={ itemSx }><CircularProgress size={ 14 } sx={{ color: 'var(--ink)' }} />저장 중…</Box>;
  }
  if (status === 'saved') {
    return <Box role="status" sx={ itemSx }><CloudDoneOutlinedIcon sx={{ fontSize: 18 }} />Supabase 에 저장됨</Box>;
  }
  if (status === 'error') {
    return (
      <Box role="alert" sx={{ ...itemSx, color: '#D32F2F' }}>
        <ErrorOutlineRoundedIcon sx={{ fontSize: 18 }} />
        { error }
        <Button size="small" onClick={ onRetry } sx={ textButtonSx }>다시 시도</Button>
      </Box>
    );
  }
  return <Box sx={{ ...itemSx, color: 'var(--graphite)' }}>수정하면 자동으로 저장돼요</Box>;
}

/**
 * AdminBar 컴포넌트
 * About 페이지의 관리자 영역입니다.
 * - 로그아웃 상태: 작은 '관리자 로그인' 버튼만
 * - 관리자: '관리자 모드' 띠 — 저장 상태 · 처음 내용으로 되돌리기 · 로그아웃
 * - 로그인했지만 관리자가 아님: 권한 없음 안내 + 로그아웃
 *
 * Props: 없음
 *
 * Example usage:
 * <AdminBar />
 */
function AdminBar() {
  const { user, isAdmin, saveStatus, saveError, signIn, signOut, resetAboutMe, retrySave } = usePortfolio();
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  if (!user) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button size="small" startIcon={ <LockOutlinedIcon /> } onClick={ () => setIsLoginOpen(true) } sx={{ ...textButtonSx, color: 'var(--graphite)', fontWeight: 500 }}>
          관리자 로그인
        </Button>
        <LoginDialog isOpen={ isLoginOpen } onClose={ () => setIsLoginOpen(false) } onSignIn={ signIn } />
      </Box>
    );
  }

  const handleReset = () => {
    if (window.confirm('About Me 내용과 스킬을 처음 내용으로 되돌릴까요? 모든 방문자에게 반영돼요.')) resetAboutMe();
  };

  return (
    <Box
      sx={{
        p: 2,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1.5,
        bgcolor: 'var(--paper-deep)',
        borderLeft: `3px solid ${isAdmin ? 'var(--signal)' : 'var(--graphite)'}`,
      }}
    >
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: { xs: 1, md: 2 } }}>
        <Typography sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          { isAdmin ? 'Admin mode' : 'Signed in' }
        </Typography>
        { isAdmin
          ? <SaveStatus status={ saveStatus } error={ saveError } onRetry={ retrySave } />
          : <Typography sx={{ fontSize: '0.9rem' }}>이 계정에는 About Me 수정 권한이 없어요.</Typography> }
      </Box>
      <Box sx={{ display: 'flex', gap: 0.5 }}>
        { isAdmin && (
          <Button size="small" startIcon={ <RestartAltRoundedIcon /> } onClick={ handleReset } sx={ textButtonSx }>
            처음 내용으로 되돌리기
          </Button>
        ) }
        <Button size="small" onClick={ signOut } sx={ textButtonSx }>로그아웃</Button>
      </Box>
    </Box>
  );
}

export default AdminBar;
