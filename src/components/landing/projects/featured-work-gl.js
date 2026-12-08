/**
 * Featured work 카드 이미지를 그리는 WebGL 렌더러
 *
 * 화면 전체를 덮는 캔버스 하나에, 카드마다 그 카드의 화면 위치(viewport)만큼만 그립니다.
 * 카드 셰이더는 세 가지 상태를 표현합니다.
 * - 기본: 사진이 1비트 도트 매트릭스로 보입니다. (주사선 · 노이즈 · 가끔 줄 밀림, 색은 setPalette 로)
 * - 현상(progress 0 → 1): 위에서 아래로 칸마다 점이 자라며 색을 띠고, 선명한 사진으로 바뀝니다.
 * - 마우스 올림(hover 0 → 1): 가운데부터 모자이크로 바뀌며 조금 어두워지고 확대됩니다.
 */

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uImage;
uniform vec2 planeSize;   // 카드 크기 (CSS px)
uniform vec2 imgSize;     // 이미지 원본 크기
uniform float uTime;
uniform float uProgress;  // 현상 진행도 0~1
uniform vec2 uResolution; // 캔버스 크기 (기기 px)
uniform float uHoverActive;
uniform float uPixelRatio;
uniform float uSeed;
uniform vec3 uFieldBg;  // 도트 사이 바탕색
uniform vec3 uDotOff;   // 사진의 어두운 부분 도트 색
uniform vec3 uDotOn;    // 사진의 밝은 부분 도트 색

const vec3 WHITE = vec3(0.957, 0.949, 0.933);

const float BAND = 0.36;   // 현상 경계 띠의 높이 (카드 높이 기준)
const float JITTER = 0.1;  // 칸마다 현상 시점을 조금씩 어긋나게
const float LEAD = 0.25;   // progress 0 에서는 카드 전체가 기본 상태로
const float TILT = 0.22;   // 화면 오른쪽일수록 조금 늦게 현상

vec2 gRatio;
float gZoom;
float gFagX;
float gScrX;
float gPxToScr;

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
// 4x4 순서 디더링 기준값 (0~1)
float bayer2(vec2 a) {
  a = floor(a);
  return fract(a.x / 2.0 + a.y * a.y * 0.75);
}
float bayer4(vec2 a) {
  return bayer2(0.5 * a) * 0.25 + bayer2(a);
}
float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}
float ease(float t) {
  return t * t * (3.0 - 2.0 * t);
}

// 카드 안 한 점(px, 왼쪽 아래 기준)의 사진 색. cover 맞춤 + 화면 위치에 따른 가로 패럴랙스
vec3 photo(vec2 px) {
  vec2 v = px / planeSize;
  float fagX = gFagX + (v.x - vUv.x) * gPxToScr;
  vec2 c = vec2(((v.x * 0.7 + fagX * 0.3) - 0.36) * gZoom + 0.5, (v.y - 0.5) * gZoom + 0.5);
  return texture2D(uImage, vec2(c.x * gRatio.x + (1.0 - gRatio.x) * 0.5, c.y * gRatio.y + (1.0 - gRatio.y) * 0.5)).rgb;
}

// 한 점의 현상 단계: 0 미만 기본, 0~1 진행 중, 1 이상 완전한 사진
float revealAt(vec2 px) {
  vec2 v = px / planeSize;
  float sx = clamp(gScrX + (v.x - vUv.x) * gPxToScr, 0.0, 1.0);
  float t = (1.0 - v.y) + TILT * sx;
  return (uProgress * (1.0 + TILT + JITTER + BAND + LEAD) - LEAD - t) / BAND;
}

void main() {
  float dpr = max(uPixelRatio, 1.0);
  gZoom = 1.0 / (1.0 + uHoverActive * 0.1);
  gRatio = vec2(
    min((planeSize.x / planeSize.y) / (imgSize.x / imgSize.y), 1.0),
    min((planeSize.y / planeSize.x) / (imgSize.y / imgSize.x), 1.0)
  );
  gRatio.x *= 1.15;
  gScrX = gl_FragCoord.x / uResolution.x;
  gFagX = gScrX - 0.5;
  gPxToScr = dpr / uResolution.x;

  vec2 P = vUv * planeSize;
  vec3 tex = photo(P);
  vec3 col = tex;

  // 현상 칸 크기 — 기기 픽셀 짝수에 맞춰 도트가 또렷하게
  float fine = max(floor(planeSize.y / 104.0 * dpr * 0.5 + 0.5) * 2.0, 2.0) / dpr;

  if (uProgress < 0.999) {
    vec2 center = (floor(P / fine) + 0.5) * fine;
    vec2 cellId = floor(center / fine);
    float seed = hash21(cellId + uSeed * 13.0);
    float k = clamp(revealAt(center) - seed * JITTER / BAND, -1.0, 1.0);
    float kk = max(k, 0.0);

    // 현상 칸 하나에 디더 도트 2 x 2
    float pitch = fine * 0.5;
    vec2 dotId = floor(P / pitch);
    vec2 dotCenter = (dotId + 0.5) * pitch;
    vec2 dv = dotCenter / planeSize;

    // 줄 밀림: 가끔 가로 띠 하나가 잠깐 옆으로 튑니다.
    float slipTick = floor(uTime * 9.0);
    float slipOn = step(0.965, hash21(vec2(slipTick, uSeed * 3.1)));
    float slipY = hash21(vec2(slipTick * 1.31, uSeed + 4.0));
    float slipH = 0.015 + 0.05 * hash21(vec2(slipTick * 0.77, uSeed + 9.0));
    float slip = slipOn * step(abs(dv.y - slipY), slipH) * (hash21(vec2(slipTick, 2.0)) - 0.5) * fine * 9.0;

    // 밝기: 어두운 부분 누르기, 위아래 비네팅, 움직이는 주사선, 노이즈
    float L = luma(photo(dotCenter + vec2(slip, 0.0)));
    L = pow(smoothstep(0.05, 0.92, L), 1.3);
    L *= mix(0.55, 1.0, smoothstep(0.0, 0.18, dv.y) * smoothstep(1.0, 0.82, dv.y));
    float scanY = fract(uSeed * 0.37 - uTime * 0.09) * 1.3 - 0.15;
    L += exp(-pow((dv.y - scanY) / 0.04, 2.0)) * 0.1;
    L += (hash21(dotId + floor(uTime * 12.0) * 3.7) - 0.5) * 0.06;
    L += smoothstep(-0.9, 0.0, k) * 0.16;

    float lit = smoothstep(0.0, 0.05, L - bayer4(dotId) - 0.03);
    float dotAa = 0.75 / (pitch * dpr);
    float dotMask = 1.0 - smoothstep(0.4 - dotAa, 0.4 + dotAa, length((P - dotCenter) / pitch));
    vec3 field = mix(uFieldBg, mix(uDotOff, uDotOn, lit), dotMask);

    // 현상: 칸에서 점이 자라나 색을 띠고, 칸을 채운 뒤 사진으로 선명해집니다.
    vec3 cellCol = photo(center);
    vec3 dotCol = mix(vec3(luma(cellCol)), cellCol, smoothstep(0.0, 0.35, kk));
    dotCol += WHITE * exp(-pow((k - 0.05) / 0.07, 2.0)) * 0.3;
    float radius = mix(-0.05, 0.78, ease(clamp(kk / 0.5, 0.0, 1.0)));
    float aa = 0.75 / (fine * dpr);
    float mask = 1.0 - smoothstep(radius - aa, radius + aa, length((P - center) / fine));
    vec3 mosaic = mix(field, dotCol, mask);

    col = mix(mosaic, tex, smoothstep(0.5, 1.0, kk));
  }

  if (uHoverActive > 0.001) {
    // 마우스 올림: 가운데부터 바깥으로, 칸마다 사진의 한 색으로 채운 모자이크 (조금 더 어둡게)
    float hc = fine * 1.5;
    vec2 hCenter = (floor(P / hc) + 0.5) * hc;
    vec3 hCol = photo(hCenter);
    float dist = length((hCenter / planeSize - 0.5) * vec2(planeSize.x / planeSize.y, 1.0));
    float hh = ease(clamp(uHoverActive * 1.8 - dist, 0.0, 1.0));
    col = mix(col, hCol, 0.75 * hh) * mix(1.0, 0.7, hh);
  }

  gl_FragColor = vec4(col, 1.0);
}`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? 'shader compile failed');
  }
  return shader;
}

/**
 * 렌더러를 만듭니다. WebGL 을 쓸 수 없으면 null 을 돌려줍니다. (그때는 일반 <img> 를 보여주면 됩니다)
 * @param {HTMLCanvasElement} canvas
 * @returns {{ setCard, removeCard, setPalette, render, resize, destroy } | null}
 */
export function createFeaturedWorkRenderer(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;

  let program;
  try {
    program = gl.createProgram();
    gl.attachShader(program, compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
    gl.attachShader(program, compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
    gl.bindAttribLocation(program, 0, 'aPosition');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('link failed');
  } catch {
    return null;
  }

  const uniforms = {};
  ['uImage', 'planeSize', 'imgSize', 'uTime', 'uProgress', 'uResolution', 'uHoverActive', 'uPixelRatio', 'uSeed', 'uFieldBg', 'uDotOff', 'uDotOn'].forEach((name) => {
    uniforms[name] = gl.getUniformLocation(program, name);
  });

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(program);
  gl.enable(gl.SCISSOR_TEST);

  /** key → { element, texture, width, height, seed, isReady } */
  const cards = new Map();
  let pixelRatio = 1;
  let palette = { fieldBg: [0.957, 0.949, 0.933], dotOff: [0.067, 0.067, 0.067], dotOn: [0.922, 0.910, 0.886] };

  /**
   * 도트 매트릭스 색을 정합니다. (각 값은 0~1 RGB 배열)
   * @param {{ fieldBg: number[], dotOff: number[], dotOn: number[] }} nextPalette
   */
  const setPalette = (nextPalette) => { palette = nextPalette; };

  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * pixelRatio));
    canvas.height = Math.max(1, Math.round(height * pixelRatio));
  };

  /**
   * 카드를 등록합니다. 이미지가 준비되면 onReady 를, 실패하면 onError 를 부릅니다.
   * @param {string} key - 카드 구분 값
   * @param {HTMLElement} element - 이미지가 놓일 자리(크기 · 위치 기준)
   * @param {string} src - 이미지 주소
   * @param {number} seed - 카드마다 다른 노이즈를 위한 값
   */
  const setCard = (key, element, src, seed, { onReady, onError } = {}) => {
    const existing = cards.get(key);
    if (existing && existing.src === src) {
      existing.element = element;
      return;
    }
    if (existing) gl.deleteTexture(existing.texture);

    const card = { element, src, seed, texture: gl.createTexture(), width: 1, height: 1, isReady: false };
    cards.set(key, card);

    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    image.onload = () => {
      if (cards.get(key) !== card) return;
      gl.bindTexture(gl.TEXTURE_2D, card.texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      // 크기가 2의 거듭제곱이 아닌 이미지도 쓸 수 있도록 밉맵 없이, 가장자리는 늘려서
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      } catch {
        onError?.(); // 다른 도메인 이미지라 WebGL 에서 쓸 수 없는 경우
        return;
      }
      card.width = image.naturalWidth;
      card.height = image.naturalHeight;
      card.isReady = true;
      onReady?.();
    };
    image.onerror = () => onError?.();
    image.src = src;
  };

  const removeCard = (key) => {
    const card = cards.get(key);
    if (!card) return;
    gl.deleteTexture(card.texture);
    cards.delete(key);
  };

  /**
   * 한 프레임을 그립니다.
   * @param {number} time - 초
   * @param {number} progress - 현상 진행도 0~1
   * @param {(key: string) => number} getHover - 카드별 마우스 올림 정도 0~1
   */
  const render = (time, progress, getHover) => {
    const canvasRect = canvas.getBoundingClientRect();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.scissor(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.uniform1f(uniforms.uTime, time);
    gl.uniform1f(uniforms.uProgress, progress);
    gl.uniform2f(uniforms.uResolution, canvas.width, canvas.height);
    gl.uniform1f(uniforms.uPixelRatio, pixelRatio);
    gl.uniform1i(uniforms.uImage, 0);
    gl.uniform3fv(uniforms.uFieldBg, palette.fieldBg);
    gl.uniform3fv(uniforms.uDotOff, palette.dotOff);
    gl.uniform3fv(uniforms.uDotOn, palette.dotOn);
    gl.activeTexture(gl.TEXTURE0);

    cards.forEach((card, key) => {
      if (!card.isReady || !card.element.isConnected) return;
      const rect = card.element.getBoundingClientRect();
      const left = rect.left - canvasRect.left;
      const top = rect.top - canvasRect.top;
      // 화면 밖 카드는 건너뜁니다.
      if (left > canvasRect.width || left + rect.width < 0 || top > canvasRect.height || top + rect.height < 0) return;

      const x = Math.round(left * pixelRatio);
      const y = Math.round((canvasRect.height - top - rect.height) * pixelRatio);
      const width = Math.round(rect.width * pixelRatio);
      const height = Math.round(rect.height * pixelRatio);
      gl.viewport(x, y, width, height);
      gl.scissor(x, y, width, height);

      gl.bindTexture(gl.TEXTURE_2D, card.texture);
      gl.uniform2f(uniforms.planeSize, rect.width, rect.height);
      gl.uniform2f(uniforms.imgSize, card.width, card.height);
      gl.uniform1f(uniforms.uHoverActive, getHover(key));
      gl.uniform1f(uniforms.uSeed, card.seed);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
  };

  const destroy = () => {
    cards.forEach((card) => gl.deleteTexture(card.texture));
    cards.clear();
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };

  resize();
  return { setCard, removeCard, setPalette, render, resize, destroy };
}
