/**
 * 큰 제목을 위로 늘리는 스타일
 * 영문 디스플레이 폰트(Syne)는 글자 폭이 넓어서 납작해 보입니다.
 * 글자 아래쪽(기준선)을 고정한 채 세로로만 늘려 더 길쭉하고 힘 있는 인상을 줍니다.
 *
 * transform 은 레이아웃 크기를 바꾸지 않으므로, 늘어난 만큼 위쪽 여백(paddingTop)을 더해
 * 위 요소와 겹치지 않게 합니다. (글자는 상자 아래쪽에 붙어 있어서 여백이 함께 늘어나도 괜찮습니다)
 *
 * @param {object} [options]
 * @param {number} [options.lineHeight=1] - 제목의 lineHeight (em 기준)
 * @param {number} [options.lines=1] - 보통 몇 줄로 보이는지
 * @returns {object} MUI sx 객체
 *
 * Example usage:
 * <Typography sx={{ fontSize: '4rem', lineHeight: 1, ...stretchUpSx() }}>Projects</Typography>
 */
export const STRETCH_RATIO = 1.25;

export function stretchUpSx({ lineHeight = 1, lines = 1 } = {}) {
  return {
    transform: `scaleY(${STRETCH_RATIO})`,
    transformOrigin: 'left bottom',
    paddingTop: `${((STRETCH_RATIO - 1) * lineHeight * lines).toFixed(3)}em`,
  };
}
