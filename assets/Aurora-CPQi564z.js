import{R as k,P as q,M as G}from"./Mesh-CwXV3WjE.js";import{T as U}from"./Triangle-64ffRKNB.js";import{C as D}from"./Color-YRkaOI4u.js";import{d as O,cb as V,g as j,M as J,G as T,a as K,o as Q,U as X,n as Y,_ as Z}from"./index-DWE3Khhm.js";const $=`#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`,ee=`#version 300 es
precision mediump float;

uniform float uTime;
uniform float uAmplitude;
uniform vec3 uColorStops[3];
uniform vec2 uResolution;
uniform float uBlend;
uniform float uIntensity;

out vec4 fragColor;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v){
  const vec4 C = vec4(
      0.211324865405187, 0.366025403784439,
      -0.577350269189626, 0.024390243902439
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);

  vec3 p = permute(
      permute(i.y + vec3(0.0, i1.y, 1.0))
    + i.x + vec3(0.0, i1.x, 1.0)
  );

  vec3 m = max(
      0.5 - vec3(
          dot(x0, x0),
          dot(x12.xy, x12.xy),
          dot(x12.zw, x12.zw)
      ),
      0.0
  );
  m = m * m;
  m = m * m;

  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);

  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;

  vec3 rampColor = uv.x < 0.5
    ? mix(uColorStops[0], uColorStops[1], uv.x * 2.0)
    : mix(uColorStops[1], uColorStops[2], (uv.x - 0.5) * 2.0);

  float height = snoise(vec2(uv.x * 2.0 + uTime * 0.1, uTime * 0.25)) * 0.5 * uAmplitude;
  height = exp(height);
  height = (uv.y * 2.0 - height + 0.2);
  float intensity = 0.6 * height;

  float midPoint = 0.20;
  float auroraAlpha = smoothstep(midPoint - uBlend * 0.5, midPoint + uBlend * 0.5, intensity);
  float finalAlpha = auroraAlpha * smoothstep(0.0, 0.5, intensity) * uIntensity;

  fragColor = vec4(rampColor * finalAlpha, finalAlpha);
}
`,te=O({__name:"Aurora",props:{colorStops:{default:()=>["#7cff67","#171D22","#7cff67"]},amplitude:{default:1},blend:{default:.5},time:{},speed:{default:1},intensity:{default:1},className:{default:""},style:{default:()=>({})},resolutionScale:{default:.45},maxFps:{default:60}},setup(B){const n=B,h=V("containerRef");let r=null,s=null,u=null;const x=t=>(t&&t.length>=3?t:["#27FF64","#7cff67","#27FF64"]).slice(0,3).map(o=>{const a=new D(o);return[a.r,a.g,a.b]}),H=()=>{var S,R,_;const t=h.value;if(!t)return;r=new k({alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,dpr:1,powerPreference:"low-power"});const e=r.gl;e.clearColor(0,0,0,0),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.canvas.style.backgroundColor="transparent";let o,a=null;const y=()=>{var E,F;if(!t||!r)return;const i=((E=t.parentElement)==null?void 0:E.offsetWidth)||t.offsetWidth||window.innerWidth,v=((F=t.parentElement)==null?void 0:F.offsetHeight)||t.offsetHeight||window.innerHeight,d=Math.max(.25,Math.min(1,n.resolutionScale)),b=Math.max(Math.round(i*d),160),z=Math.max(Math.round(v*d),160);r.setSize(b,z),e.canvas.style.width="100%",e.canvas.style.height="100%",o&&(o.uniforms.uResolution.value=[b,z])},g=()=>{a!==null&&window.clearTimeout(a),a=window.setTimeout(y,120)};window.addEventListener("resize",g);const f=new U(e);f.attributes.uv&&delete f.attributes.uv;const w=Math.max(.25,Math.min(1,n.resolutionScale)),W=Math.max(Math.round((((S=t.parentElement)==null?void 0:S.offsetWidth)||t.offsetWidth||window.innerWidth)*w),160),I=Math.max(Math.round((((R=t.parentElement)==null?void 0:R.offsetHeight)||t.offsetHeight||window.innerHeight)*w),160);o=new q(e,{vertex:$,fragment:ee,uniforms:{uTime:{value:0},uAmplitude:{value:n.amplitude},uColorStops:{value:x(n.colorStops)},uResolution:{value:[W,I]},uBlend:{value:n.blend},uIntensity:{value:n.intensity}}}),s=o;const L=new G(e,{geometry:f,program:o});t.appendChild(e.canvas),e.canvas.style.width="100%",e.canvas.style.height="100%",e.canvas.style.display="block",e.canvas.style.position="absolute",e.canvas.style.top="0",e.canvas.style.left="0";const C=typeof window<"u"&&((_=window.matchMedia)==null?void 0:_.call(window,"(prefers-reduced-motion: reduce)").matches),N=1e3/Math.max(15,Math.min(60,n.maxFps));let l=0,m=0,c=!1;const M=i=>{if(!o||!r)return;const v=n.time??i*.01,d=n.speed??1;o.uniforms.uTime.value=v*d*.1,r.render({scene:L})},p=i=>{c||(l=requestAnimationFrame(p),!(m&&i-m<N-1.5)&&(m=i,M(i)))};y(),C?M(0):l=requestAnimationFrame(p);const A=()=>{C||(document.hidden?(c=!0,l&&(cancelAnimationFrame(l),l=0)):c&&(c=!1,m=0,l=requestAnimationFrame(p)))};document.addEventListener("visibilitychange",A),u=()=>{var i;c=!0,l&&cancelAnimationFrame(l),a!==null&&window.clearTimeout(a),window.removeEventListener("resize",g),document.removeEventListener("visibilitychange",A),t&&e.canvas.parentNode===t&&t.removeChild(e.canvas),(i=e.getExtension("WEBGL_lose_context"))==null||i.loseContext(),s=null,r=null}},P=()=>{u==null||u(),u=null};return j(()=>{H()}),J(()=>{P()}),T(()=>[n.amplitude,n.blend,n.intensity],([t,e,o])=>{s&&(s.uniforms.uAmplitude.value=t??1,s.uniforms.uBlend.value=e??.5,s.uniforms.uIntensity.value=o??1)}),T(()=>n.colorStops,t=>{s&&(s.uniforms.uColorStops.value=x(t))},{deep:!0}),(t,e)=>(Q(),K("div",{ref_key:"containerRef",ref:h,class:Y([t.className,"relative"]),style:X(t.style)},null,6))}}),se=Z(te,[["__scopeId","data-v-00eac611"]]);export{se as default};
