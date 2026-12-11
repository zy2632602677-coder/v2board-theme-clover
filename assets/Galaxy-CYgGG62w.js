import{d as E,cb as P,r as d,g as z,M as D,G as k,a as H,o as G,R as N}from"./index-DWE3Khhm.js";import{R as V,P as K,M as q}from"./Mesh-CwXV3WjE.js";import{T as Y}from"./Triangle-64ffRKNB.js";import{C as _}from"./Color-YRkaOI4u.js";const W=`
attribute vec2 uv;
attribute vec2 position;

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0, 1);
}
`,X=`
precision highp float;

uniform float uTime;
uniform vec3 uResolution;
uniform vec2 uFocal;
uniform vec2 uRotation;
uniform float uStarSpeed;
uniform float uDensity;
uniform float uHueShift;
uniform float uSpeed;
uniform vec2 uMouse;
uniform float uGlowIntensity;
uniform float uSaturation;
uniform bool uMouseRepulsion;
uniform float uTwinkleIntensity;
uniform float uRotationSpeed;
uniform float uRepulsionStrength;
uniform float uMouseActiveFactor;
uniform float uAutoCenterRepulsion;
uniform bool uTransparent;

varying vec2 vUv;

#define NUM_LAYER 3.0
#define STAR_COLOR_CUTOFF 0.2
#define MAT45 mat2(0.7071, -0.7071, 0.7071, 0.7071)
#define PERIOD 3.0

float Hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float tri(float x) {
  return abs(fract(x) * 2.0 - 1.0);
}

float tris(float x) {
  float t = fract(x);
  return 1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0));
}

float trisn(float x) {
  float t = fract(x);
  return 2.0 * (1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0))) - 1.0;
}

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

float Star(vec2 uv, float d, float flare) {
  float m = (0.05 * uGlowIntensity) / max(d, 0.001);
  if (flare > 0.001) {
    float rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
    m += rays * flare * uGlowIntensity;
    vec2 ruv = uv * MAT45;
    rays = smoothstep(0.0, 1.0, 1.0 - abs(ruv.x * ruv.y * 1000.0));
    m += rays * 0.3 * flare * uGlowIntensity;
  }
  m *= smoothstep(1.0, 0.2, d);
  return m;
}

vec3 StarLayer(vec2 uv) {
  vec3 col = vec3(0.0);

  vec2 gv = fract(uv) - 0.5;
  vec2 id = floor(uv);
  float tSpeed = uTime * uSpeed;
  float tSlow10 = tSpeed * 0.1;
  float tSlow30 = tSpeed * 0.033333;

  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 offset = vec2(float(x), float(y));
      vec2 si = id + offset;
      float seed = Hash21(si);
      vec2 pad = vec2(tris(seed * 34.0 + tSlow10), tris(seed * 38.0 + tSlow30)) - 0.5;
      vec2 dUv = gv - offset - pad;

      // 距离早退：d >= 1.0 时 smoothstep(1.0, 0.2, d) 恒为 0，跳过约 60% 无效邻格计算
      float d2 = dot(dUv, dUv);
      if (d2 >= 1.0) continue;

      float d = sqrt(d2);
      float size = fract(seed * 345.32);
      float flareSize = 0.0;
      if (size > 0.9) {
        float glossLocal = tri(uStarSpeed / (PERIOD * seed + 1.0));
        flareSize = smoothstep(0.9, 1.0, size) * glossLocal;
      }

      float star = Star(dUv, d, flareSize);
      if (star <= 0.0005) continue;

      float red = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 1.0)) + STAR_COLOR_CUTOFF;
      float blu = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 3.0)) + STAR_COLOR_CUTOFF;
      float grn = min(red, blu) * seed;
      vec3 base;

      // 饱和度为 0 时直接取明度灰度，省去高开销的 atan / hsv2rgb 计算
      if (uSaturation > 0.001) {
        vec3 rawBase = vec3(red, grn, blu);
        float hue = atan(rawBase.g - rawBase.r, rawBase.b - rawBase.r) / (2.0 * 3.14159) + 0.5;
        hue = fract(hue + uHueShift / 360.0);
        float sat = length(rawBase - vec3(dot(rawBase, vec3(0.299, 0.587, 0.114)))) * uSaturation;
        float val = max(max(rawBase.r, rawBase.g), rawBase.b);
        base = hsv2rgb(vec3(hue, sat, val));
      } else {
        float val = max(max(red, grn), blu);
        base = vec3(val);
      }

      if (uTwinkleIntensity > 0.001) {
        float twinkle = trisn(tSpeed + seed * 6.2831) * 0.5 + 1.0;
        star *= mix(1.0, twinkle, uTwinkleIntensity);
      }

      col += star * size * base;
    }
  }

  return col;
}

void main() {
  vec2 focalPx = uFocal * uResolution.xy;
  vec2 uv = (vUv * uResolution.xy - focalPx) / uResolution.y;

  vec2 mouseNorm = uMouse - vec2(0.5);
  
  if (uAutoCenterRepulsion > 0.0) {
    vec2 centerUV = vec2(0.0, 0.0); // Center in UV space
    float centerDist = length(uv - centerUV);
    vec2 repulsion = normalize(uv - centerUV) * (uAutoCenterRepulsion / (centerDist + 0.1));
    uv += repulsion * 0.05;
  } else if (uMouseRepulsion) {
    vec2 mousePosUV = (uMouse * uResolution.xy - focalPx) / uResolution.y;
    float mouseDist = length(uv - mousePosUV);
    vec2 repulsion = normalize(uv - mousePosUV) * (uRepulsionStrength / (mouseDist + 0.1));
    uv += repulsion * 0.05 * uMouseActiveFactor;
  } else {
    vec2 mouseOffset = mouseNorm * 0.1 * uMouseActiveFactor;
    uv += mouseOffset;
  }

  float autoRotAngle = uTime * uRotationSpeed;
  mat2 autoRot = mat2(cos(autoRotAngle), -sin(autoRotAngle), sin(autoRotAngle), cos(autoRotAngle));
  uv = autoRot * uv;

  uv = mat2(uRotation.x, -uRotation.y, uRotation.y, uRotation.x) * uv;

  vec3 col = vec3(0.0);

  for (int layer = 0; layer < 3; layer++) {
    float i = float(layer) / NUM_LAYER;
    float depth = fract(i + uStarSpeed * uSpeed);
    float scale = mix(20.0 * uDensity, 0.5 * uDensity, depth);
    float fade = depth * smoothstep(1.0, 0.9, depth);
    col += StarLayer(uv * scale + i * 453.32) * fade;
  }

  if (uTransparent) {
    float alpha = length(col);
    alpha = smoothstep(0.0, 0.3, alpha); // Enhance contrast
    alpha = min(alpha, 1.0); // Clamp to maximum 1.0
    gl_FragColor = vec4(col, alpha);
  } else {
    gl_FragColor = vec4(col, 1.0);
  }
}
`,Z=E({__name:"Galaxy",props:{focal:{default:()=>[.5,.5]},rotation:{default:()=>[1,0]},starSpeed:{default:.5},density:{default:1},hueShift:{default:140},disableAnimation:{type:Boolean,default:!1},speed:{default:1},mouseInteraction:{type:Boolean,default:!0},glowIntensity:{default:.3},saturation:{default:0},mouseRepulsion:{type:Boolean,default:!0},twinkleIntensity:{default:.3},rotationSpeed:{default:.1},repulsionStrength:{default:2},autoCenterRepulsion:{default:0},transparent:{type:Boolean,default:!0},resolutionScale:{default:.72},maxFps:{default:60}},setup(L){const t=L,m=P("ctnDom"),p=d({x:.5,y:.5}),l=d({x:.5,y:.5}),h=d(0),y=d(0);let n=null;const R=()=>{var T;if(!m.value)return;const o=m.value,c=new V({alpha:t.transparent,premultipliedAlpha:!1,antialias:!1,depth:!1,stencil:!1,dpr:1,powerPreference:"low-power"}),e=c.gl;e.canvas.style.width="100%",e.canvas.style.height="100%",e.canvas.style.display="block",t.transparent?(e.enable(e.BLEND),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA),e.clearColor(0,0,0,0)):e.clearColor(0,0,0,1);let u,r=null;function x(){const a=Math.max(.4,Math.min(1,t.resolutionScale)),s=Math.max(1,Math.round(o.offsetWidth*a)),g=Math.max(1,Math.round(o.offsetHeight*a));c.setSize(s,g),e.canvas.style.width="100%",e.canvas.style.height="100%",u&&(u.uniforms.uResolution.value=new _(e.canvas.width,e.canvas.height,e.canvas.width/e.canvas.height))}function A(){r!==null&&window.clearTimeout(r),r=window.setTimeout(x,120)}window.addEventListener("resize",A,!1),x();const U=new Y(e);u=new K(e,{vertex:W,fragment:X,uniforms:{uTime:{value:0},uResolution:{value:new _(e.canvas.width,e.canvas.height,e.canvas.width/e.canvas.height)},uFocal:{value:new Float32Array(t.focal)},uRotation:{value:new Float32Array(t.rotation)},uStarSpeed:{value:t.starSpeed},uDensity:{value:t.density},uHueShift:{value:t.hueShift},uSpeed:{value:t.speed},uMouse:{value:new Float32Array([l.value.x,l.value.y])},uGlowIntensity:{value:t.glowIntensity},uSaturation:{value:t.saturation},uMouseRepulsion:{value:t.mouseRepulsion},uTwinkleIntensity:{value:t.twinkleIntensity},uRotationSpeed:{value:t.rotationSpeed},uRepulsionStrength:{value:t.repulsionStrength},uMouseActiveFactor:{value:0},uAutoCenterRepulsion:{value:t.autoCenterRepulsion},uTransparent:{value:t.transparent}}});const I=new q(e,{geometry:U,program:u}),w=typeof window<"u"&&((T=window.matchMedia)==null?void 0:T.call(window,"(prefers-reduced-motion: reduce)").matches),O=1e3/Math.max(10,Math.min(60,t.maxFps));let i=0,v=0,f=!1;function M(a){!t.disableAnimation&&!w&&(u.uniforms.uTime.value=a*.001,u.uniforms.uStarSpeed.value=a*.001*t.starSpeed/10);const s=.05;l.value.x+=(p.value.x-l.value.x)*s,l.value.y+=(p.value.y-l.value.y)*s,y.value+=(h.value-y.value)*s,u.uniforms.uMouse.value[0]=l.value.x,u.uniforms.uMouse.value[1]=l.value.y,u.uniforms.uMouseActiveFactor.value=y.value,c.render({scene:I})}function S(a){f||(i=requestAnimationFrame(S),!(v&&a-v<O-1.5)&&(v=a,M(a)))}o.appendChild(e.canvas),t.disableAnimation||w?M(0):i=requestAnimationFrame(S);function b(){t.disableAnimation||w||(document.hidden?(f=!0,i&&(cancelAnimationFrame(i),i=0)):f&&(f=!1,v=0,i=requestAnimationFrame(S)))}document.addEventListener("visibilitychange",b);function F(a){const s=o.getBoundingClientRect(),g=(a.clientX-s.left)/s.width,B=1-(a.clientY-s.top)/s.height;p.value={x:g,y:B},h.value=1}function C(){h.value=0}t.mouseInteraction&&(o.addEventListener("mousemove",F,{passive:!0}),o.addEventListener("mouseleave",C,{passive:!0})),n=()=>{var a;f=!0,i&&cancelAnimationFrame(i),r!==null&&window.clearTimeout(r),window.removeEventListener("resize",A),document.removeEventListener("visibilitychange",b),t.mouseInteraction&&(o.removeEventListener("mousemove",F),o.removeEventListener("mouseleave",C)),e.canvas.parentNode===o&&o.removeChild(e.canvas),(a=e.getExtension("WEBGL_lose_context"))==null||a.loseContext()}};return z(()=>{n==null||n(),R()}),D(()=>{n==null||n()}),k(()=>t,()=>{n==null||n(),R()},{deep:!0}),(o,c)=>(G(),H("div",N({ref_key:"ctnDom",ref:m,class:"relative w-full h-full"},o.$attrs),null,16))}});export{Z as default};
