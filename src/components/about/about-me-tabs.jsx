import { useState } from 'react';
import { Box, Button, FormControlLabel, Switch, Tab, Tabs, TextField, Typography } from '@mui/material';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import { primaryButtonSx, secondaryButtonSx } from '../projects/project-button-styles';

/** 작은 버튼 크기 */
const smallButtonSx = { py: 0.5, px: 1.75, fontSize: '0.85rem' };

/**
 * SectionEditor 컴포넌트
 * 섹션 내용을 고치는 입력창입니다. '저장'을 누르면 onSave 로 넘깁니다.
 * 탭을 바꾸면 key 가 바뀌어 새로 만들어지므로, 저장하지 않은 내용은 버려집니다.
 *
 * Props:
 * @param {object} section - { id, title, content } [Required]
 * @param {(content: string) => void} onSave - 저장 [Required]
 * @param {() => void} onCancel - 취소 [Required]
 *
 * Example usage:
 * <SectionEditor key={ section.id } section={ section } onSave={ save } onCancel={ close } />
 */
function SectionEditor({ section, onSave, onCancel }) {
  const [draft, setDraft] = useState(section.content);
  const isEmpty = draft.trim().length === 0;

  return (
    <Box component="form" onSubmit={ (event) => { event.preventDefault(); if (!isEmpty) onSave(draft.trim()); } }>
      <TextField
        value={ draft }
        onChange={ (event) => setDraft(event.target.value) }
        label={ `${section.title} 수정` }
        multiline
        minRows={ 4 }
        fullWidth
        autoFocus
        error={ isEmpty }
        helperText={ isEmpty ? '내용을 입력해 주세요.' : `${draft.trim().length}자 · Home 에는 앞 100자까지 요약돼요` }
        sx={{
          '& .MuiOutlinedInput-root': { fontSize: { xs: '1.05rem', md: '1.2rem' }, lineHeight: 1.8, color: 'var(--ink)' },
          '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--ink)' },
          '& .MuiInputLabel-root.Mui-focused': { color: 'var(--ink)' },
          '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--ink)' },
        }}
      />
      <Box sx={{ mt: 2, display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
        <Button onClick={ onCancel } sx={{ ...secondaryButtonSx, ...smallButtonSx }}>취소</Button>
        <Button type="submit" disabled={ isEmpty } sx={{ ...primaryButtonSx, ...smallButtonSx }}>저장</Button>
      </Box>
    </Box>
  );
}

/**
 * AboutMeTabs 컴포넌트
 * 콘텐츠 섹션들을 탭으로 보여줍니다. 탭을 누르면 아래에 그 섹션의 내용이 나타납니다.
 * onUpdate 를 주면 '수정' 버튼으로 내용을 고치고, 'Home 에 표시' 스위치로 showInHome 을 바꿀 수 있습니다.
 * (바꾼 내용은 Context 를 통해 Home 탭에 바로 반영됩니다)
 * 모바일에서는 탭 줄을 좌우로 밀어서 넘길 수 있습니다.
 *
 * Props:
 * @param {Array<{ id: string, title: string, content: string, showInHome: boolean }>} sections - 콘텐츠 섹션 목록 [Required]
 * @param {(id: string, patch: object) => void} onUpdate - 섹션 수정 (없으면 읽기 전용) [Optional]
 *
 * Example usage:
 * <AboutMeTabs sections={ aboutMeData.sections } onUpdate={ updateSection } />
 */
function AboutMeTabs({ sections, onUpdate }) {
  const [activeId, setActiveId] = useState(sections[0]?.id);
  const [editingId, setEditingId] = useState(null);
  const activeIndex = Math.max(0, sections.findIndex((section) => section.id === activeId));

  if (sections.length === 0) return null;

  return (
    <Box>
      <Tabs
        value={ activeIndex }
        onChange={ (_, index) => { setActiveId(sections[index].id); setEditingId(null); } }
        variant="scrollable"
        scrollButtons="auto"
        allowScrollButtonsMobile
        aria-label="About Me 콘텐츠"
        sx={{
          borderBottom: '1px solid var(--ink)',
          '& .MuiTabs-indicator': { height: 3, bgcolor: 'var(--signal)' },
          '& .MuiTab-root': {
            minHeight: 56,
            px: { xs: 2, md: 3 },
            fontSize: { xs: '0.95rem', md: '1.05rem' },
            fontWeight: 700,
            color: 'var(--graphite)',
            textTransform: 'none',
          },
          '& .MuiTab-root.Mui-selected': { color: 'var(--ink)' },
          '& .MuiTabs-scrollButtons': { color: 'var(--ink)' },
        }}
      >
        { sections.map((section, index) => (
          <Tab
            key={ section.id }
            id={ `about-tab-${section.id}` }
            aria-controls={ `about-panel-${section.id}` }
            label={ (
              <Box component="span" sx={{ display: 'inline-flex', alignItems: 'baseline', gap: 1 }}>
                <Box component="span" sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 400 }}>
                  { `(${String(index + 1).padStart(2, '0')})` }
                </Box>
                { section.title }
              </Box>
            ) }
          />
        )) }
      </Tabs>

      { sections.map((section, index) => (
        <Box
          key={ section.id }
          role="tabpanel"
          id={ `about-panel-${section.id}` }
          aria-labelledby={ `about-tab-${section.id}` }
          hidden={ index !== activeIndex }
          sx={{ py: { xs: 4, md: 6 } }}
        >
          { index === activeIndex && (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '4fr 8fr' }, gap: { xs: 2, md: 6 } }}>
              <Box>
                <Typography component="h2" sx={{ m: 0, fontWeight: 800, fontSize: { xs: '1.5rem', md: '1.9rem' }, lineHeight: 1.2, letterSpacing: '-0.03em' }}>
                  { section.title }
                </Typography>
                <Box sx={{ mt: 1.5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
                  { onUpdate ? (
                    <>
                      <FormControlLabel
                        control={ (
                          <Switch
                            size="small"
                            checked={ section.showInHome }
                            onChange={ (event) => onUpdate(section.id, { showInHome: event.target.checked }) }
                            sx={{
                              '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--ink)' },
                              '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: 'var(--signal)', opacity: 1 },
                            }}
                          />
                        ) }
                        label="Home 에 표시"
                        sx={{ m: 0, gap: 0.5, '& .MuiFormControlLabel-label': { fontFamily: 'var(--font-mono)', fontSize: '0.75rem', letterSpacing: '0.04em' } }}
                      />
                      { editingId !== section.id && (
                        <Button onClick={ () => setEditingId(section.id) } startIcon={ <EditRoundedIcon /> } sx={{ ...secondaryButtonSx, ...smallButtonSx }}>
                          수정
                        </Button>
                      ) }
                    </>
                  ) : section.showInHome && (
                    <Box component="span" sx={{ px: 1, py: 0.25, border: '1px solid var(--ink)', borderRadius: 999, fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>
                      Home 에도 표시
                    </Box>
                  ) }
                </Box>
              </Box>
              { editingId === section.id ? (
                <SectionEditor
                  key={ section.id }
                  section={ section }
                  onSave={ (content) => { onUpdate(section.id, { content }); setEditingId(null); } }
                  onCancel={ () => setEditingId(null) }
                />
              ) : (
                <Typography sx={{ fontSize: { xs: '1.1rem', md: '1.35rem' }, lineHeight: 1.8, color: 'var(--ink)', maxWidth: 720, whiteSpace: 'pre-line' }}>
                  { section.content }
                </Typography>
              ) }
            </Box>
          ) }
        </Box>
      )) }
    </Box>
  );
}

export default AboutMeTabs;
