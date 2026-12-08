import { useState } from 'react';
import {
  Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControlLabel, List, ListItemButton, ListSubheader, Slider, Typography,
} from '@mui/material';
import SkillIcon from './skill-icon';
import { ADDABLE_SKILLS, SKILL_CATEGORIES } from './skills-data';

/**
 * AddSkillDialog 컴포넌트
 * '스킬 추가' 창입니다. 아직 추가하지 않은 기술을 카테고리별로 보여주고,
 * 하나를 골라 숙련도와 메인 스킬 여부를 정한 뒤 추가합니다.
 *
 * Props:
 * @param {boolean} isOpen - 창 열림 여부 [Required]
 * @param {() => void} onClose - 닫기 [Required]
 * @param {(skill: object) => void} onAdd - 추가 { icon, name, level, category, isMain } [Required]
 * @param {string[]} existingNames - 이미 있는 기술 이름 (목록에서 뺍니다) [Required]
 *
 * Example usage:
 * <AddSkillDialog isOpen={ isOpen } onClose={ close } onAdd={ addSkill } existingNames={ ['HTML'] } />
 */
function AddSkillDialog({ isOpen, onClose, onAdd, existingNames }) {
  const [selectedKey, setSelectedKey] = useState(null);
  const [level, setLevel] = useState(40);
  const [isMain, setIsMain] = useState(false);

  const available = ADDABLE_SKILLS.filter((skill) => !existingNames.includes(skill.name));
  const selected = available.find((skill) => skill.key === selectedKey);
  const groups = Object.keys(SKILL_CATEGORIES)
    .map((category) => ({ category, skills: available.filter((skill) => skill.category === category) }))
    .filter((group) => group.skills.length > 0);

  const reset = () => {
    setSelectedKey(null);
    setLevel(40);
    setIsMain(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSelect = (skill) => {
    setSelectedKey(skill.key);
    setLevel(skill.level);
  };

  const handleAdd = () => {
    if (!selected) return;
    onAdd({ icon: selected.icon, name: selected.name, category: selected.category, level, isMain });
    handleClose();
  };

  return (
    <Dialog
      open={ isOpen }
      onClose={ handleClose }
      fullWidth
      maxWidth="xs"
      slotProps={{ paper: { sx: { bgcolor: 'var(--paper)', color: 'var(--ink)', border: '1px solid var(--ink)', borderRadius: '4px', backgroundImage: 'none' } } }}
    >
      <DialogTitle sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}>스킬 추가</DialogTitle>

      <DialogContent dividers sx={{ borderColor: 'var(--line)', px: 0 }}>
        { groups.length === 0 ? (
          <Typography sx={{ px: 3, py: 2, color: 'var(--graphite)' }}>추가할 수 있는 기술을 모두 추가했어요.</Typography>
        ) : (
          <List dense disablePadding aria-label="추가할 기술">
            { groups.map((group) => (
              <li key={ group.category }>
                <ul style={{ padding: 0 }}>
                  <ListSubheader
                    sx={{ bgcolor: 'var(--paper)', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: SKILL_CATEGORIES[group.category].color, lineHeight: '36px' }}
                  >
                    { SKILL_CATEGORIES[group.category].label }
                  </ListSubheader>
                  { group.skills.map((skill) => (
                    <ListItemButton
                      key={ skill.key }
                      selected={ skill.key === selectedKey }
                      onClick={ () => handleSelect(skill) }
                      sx={{ gap: 1.5, px: 3, '&.Mui-selected': { bgcolor: 'var(--paper-deep)' }, '&.Mui-selected:hover': { bgcolor: 'var(--paper-deep)' } }}
                    >
                      <SkillIcon icon={ skill.icon } color={ SKILL_CATEGORIES[skill.category].color } size={ 32 } />
                      <Typography sx={{ fontWeight: 600 }}>{ skill.name }</Typography>
                    </ListItemButton>
                  )) }
                </ul>
              </li>
            )) }
          </List>
        ) }

        { selected && (
          <Box sx={{ px: 3, pt: 3 }}>
            <Typography id="add-skill-level" sx={{ fontWeight: 700 }}>
              { `${selected.name} 숙련도 · ${level}%` }
            </Typography>
            <Slider
              value={ level }
              onChange={ (_, value) => setLevel(value) }
              step={ 5 }
              min={ 0 }
              max={ 100 }
              aria-labelledby="add-skill-level"
              sx={{ color: SKILL_CATEGORIES[selected.category].color }}
            />
            <FormControlLabel
              control={ <Checkbox checked={ isMain } onChange={ (event) => setIsMain(event.target.checked) } sx={{ color: 'var(--ink)', '&.Mui-checked': { color: 'var(--ink)' } }} /> }
              label="메인 스킬로 표시"
            />
          </Box>
        ) }
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={ handleClose } sx={{ color: 'var(--ink)' }}>취소</Button>
        <Button
          onClick={ handleAdd }
          disabled={ !selected }
          variant="contained"
          disableElevation
          sx={{ bgcolor: 'var(--ink)', color: 'var(--paper)', '&:hover': { bgcolor: 'var(--ink)' } }}
        >
          추가
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default AddSkillDialog;
