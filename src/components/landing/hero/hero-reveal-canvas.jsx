import { useEffect, useRef } from 'react';
import { Box } from '@mui/material';

/** 마우스가 있는 PC 에서, '동작 줄이기'를 쓰지 않을 때만 켭니다. */
const ENABLE_QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

/** 브러시 반지름 (히어로 높이를 1 로 볼 때의 비율) */
const BRUSH_RADIUS = 0.12;
/** 마우스를 따라가는 부드러움 (0~1, 작을수록 느긋하게 따라옵니다) */
const MOUSE_SMOOTHING = 0.1;

const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

/**
 * 1단계 · 번짐 계산
 * 이전 프레임 값을 주변으로 퍼뜨리고(확산), 조금씩 옅어지게 하고(감쇠),
 * 마우스가 이전 위치 → 현재 위치로 지나간 선분 위에 새 물감을 칠합니다.
 */
const SIMULATION_SHADER = `#version 300 es
precision highp float;
uniform sampler2D uBuffer;
uniform vec2 uTexel;
uniform vec2 uMouse;
uniform vec2 uPrevMouse;
uniform float uAspect;
uniform float uRadius;
uniform float uIsMoving;
in vec2 vUv;
out vec4 outColor;

float distToSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
  return length(pa - ba * h);
}

void main() {
  float center = texture(uBuffer, vUv).r;
  float around = texture(uBuffer, vUv + vec2(uTexel.x, 0.0)).r
               + texture(uBuffer, vUv - vec2(uTexel.x, 0.0)).r
               + texture(uBuffer, vUv + vec2(0.0, uTexel.y)).r
               + texture(uBuffer, vUv - vec2(0.0, uTexel.y)).r;
  float value = mix(center, around * 0.21, 0.65);

  vec2 aspect = vec2(uAspect, 1.0);
  float dist = distToSegment(vUv * aspect, uPrevMouse * aspect, uMouse * aspect);
  value += smoothstep(uRadius, 0.0, dist) * 0.9 * uIsMoving;

  outColor = vec4(value * 0.9999, 0.0, 0.0, 1.0);
}`;

/**
 * 2단계 · 화면에 그리기
 * 노이즈로 경계를 일렁이게 비튼 뒤, 값이 기준을 넘는 곳만 칼같이(번짐 없이) 흰색으로 칠합니다.
 * 캔버스가 mix-blend-mode: difference 로 겹쳐 있어서, 흰색이 칠해진 곳은 색이 반전되어 보입니다.
 */
const COMPOSITE_SHADER = `#version 300 es
precision highp float;
uniform sampler2D uFluid;
uniform float uTime;
uniform float uThreshold;
in vec2 vUv;
out vec4 outColor;

float rand(vec2 st) {
  return fract(sin(dot(st, vec2(12.9898, 78.233))) * 43758.5453123);
}
float noise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = rand(i);
  float b = rand(i + vec2(1.0, 0.0));
  float c = rand(i + vec2(0.0, 1.0));
  float d = rand(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

void main() {
  vec2 wobble = vec2(
    noise(vUv * 22.0 + vec2(uTime * 0.6, 0.0)),
    noise(vUv * 24.0 + vec2(0.0, uTime * 0.6))
  ) - 0.5;
  float fluid = texture(uFluid, vUv + wobble * 0.05).r;
  float mask = step(uThreshold, fluid);
  outColor = vec4(vec3(mask), mask);
}`;

/** 셰이더 두 개를 묶어 프로그램을 만듭니다. */
function createProgram(gl, fragmentSource) {
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) ?? 'shader compile failed');
    }
    return shader;
  };
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
  gl.bindAttribLocation(program, 0, 'aPosition');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? 'program link failed');
  }
  const uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let index = 0; index < count; index += 1) {
    const { name } = gl.getActiveUniform(program, index);
    uniforms[name] = gl.getUniformLocation(program, name);
  }
  return { program, uniforms };
}

/**
 * 번짐 값을 담아둘 텍스처 + 프레임버퍼를 만듭니다.
 * 소수점 텍스처를 쓸 수 있으면 더 매끄럽게, 아니면 일반 텍스처로 동작합니다.
 */
function createTarget(gl, width, height, isFloat) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (isFloat) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
  } else {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  }
  const framebuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return { texture, framebuffer };
}

/**
 * HeroRevealCanvas 컴포넌트
 * 히어로 위에 겹쳐지는 WebGL 캔버스입니다. 마우스가 지나간 자리가 물감처럼 번지며
 * 화면 색이 반전되고, 경계는 노이즈로 일렁이다가 잠시 뒤 사라집니다.
 * 부모 요소는 position: relative 여야 합니다. 마우스가 없는 기기 · '동작 줄이기' 설정에서는 그리지 않습니다.
 *
 * Props: 없음
 *
 * Example usage:
 * <Box sx={{ position: 'relative' }}><HeroRevealCanvas />…</Box>
 */
function HeroRevealCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !window.matchMedia(ENABLE_QUERY).matches) return undefined;

    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return undefined;

    let simulation;
    let composite;
    try {
      simulation = createProgram(gl, SIMULATION_SHADER);
      composite = createProgram(gl, COMPOSITE_SHADER);
    } catch {
      return undefined; // WebGL 을 쓸 수 없으면 조용히 효과 없이 둡니다.
    }

    const isFloat = Boolean(gl.getExtension('EXT_color_buffer_float'));
    const threshold = isFloat ? 0.005 : 2 / 255;

    // 화면 전체를 덮는 사각형 하나
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    let targets = [];
    let simWidth = 1;
    let simHeight = 1;

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (width < 1 || height < 1) return;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      // 번짐 계산은 절반 해상도로 (성능)
      simWidth = Math.max(1, Math.round(width / 2));
      simHeight = Math.max(1, Math.round(height / 2));
      targets.forEach(({ texture, framebuffer }) => {
        gl.deleteTexture(texture);
        gl.deleteFramebuffer(framebuffer);
      });
      targets = [createTarget(gl, simWidth, simHeight, isFloat), createTarget(gl, simWidth, simHeight, isFloat)];
    };

    // 마우스 위치 (캔버스 기준 0~1, 아래쪽이 0)
    const mouse = { x: -1, y: -1 };
    const target = { x: -1, y: -1 };
    const prev = { x: -1, y: -1 };
    let hasPointer = false;

    const handlePointerMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      target.x = (event.clientX - rect.left) / rect.width;
      target.y = 1 - (event.clientY - rect.top) / rect.height;
      // 첫 움직임에서는 그 자리로 바로 옮겨, 엉뚱한 곳에서 선이 그어지지 않게 합니다.
      if (!hasPointer) {
        Object.assign(mouse, target);
        hasPointer = true;
      }
    };

    let frameId = 0;
    let isVisible = true;
    const startTime = performance.now();

    const render = () => {
      frameId = requestAnimationFrame(render);
      if (!isVisible || targets.length < 2) return;

      prev.x = mouse.x;
      prev.y = mouse.y;
      mouse.x += (target.x - mouse.x) * MOUSE_SMOOTHING;
      mouse.y += (target.y - mouse.y) * MOUSE_SMOOTHING;
      const isMoving = hasPointer && Math.hypot(mouse.x - prev.x, mouse.y - prev.y) > 0.00001;

      // 1단계: targets[0] 을 읽어 targets[1] 에 씁니다.
      gl.useProgram(simulation.program);
      gl.bindFramebuffer(gl.FRAMEBUFFER, targets[1].framebuffer);
      gl.viewport(0, 0, simWidth, simHeight);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, targets[0].texture);
      const u = simulation.uniforms;
      gl.uniform1i(u.uBuffer, 0);
      gl.uniform2f(u.uTexel, 1 / simWidth, 1 / simHeight);
      gl.uniform2f(u.uMouse, mouse.x, mouse.y);
      gl.uniform2f(u.uPrevMouse, prev.x, prev.y);
      gl.uniform1f(u.uAspect, simWidth / simHeight);
      gl.uniform1f(u.uRadius, BRUSH_RADIUS);
      gl.uniform1f(u.uIsMoving, isMoving ? 1 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      targets.reverse();

      // 2단계: 결과를 화면에 그립니다.
      gl.useProgram(composite.program);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bindTexture(gl.TEXTURE_2D, targets[0].texture);
      gl.uniform1i(composite.uniforms.uFluid, 0);
      gl.uniform1f(composite.uniforms.uTime, (performance.now() - startTime) / 1000);
      gl.uniform1f(composite.uniforms.uThreshold, threshold);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    // 히어로가 화면 밖이면 계산을 쉽니다.
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    });
    intersectionObserver.observe(canvas);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    resize();
    frameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frameId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      targets.forEach(({ texture, framebuffer }) => {
        gl.deleteTexture(texture);
        gl.deleteFramebuffer(framebuffer);
      });
      gl.deleteBuffer(buffer);
      gl.deleteProgram(simulation.program);
      gl.deleteProgram(composite.program);
    };
  }, []);

  return (
    <Box
      component="canvas"
      ref={ canvasRef }
      aria-hidden
      sx={{
        position: 'absolute',
        top: 0,
        // 바깥 여백을 넘어 화면 양 끝까지 덮습니다.
        left: 'calc(50% - 50vw)',
        width: '100vw',
        height: '100%',
        zIndex: 1,
        pointerEvents: 'none',
        mixBlendMode: 'difference',
      }}
    />
  );
}

export default HeroRevealCanvas;
