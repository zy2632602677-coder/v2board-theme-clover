import{d as H,cb as N,g as V,M as X,G as q,a as J,o as Y,_ as K}from"./index-DWE3Khhm.js";const j=`
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`,Q=`
precision mediump float;
uniform vec2 iResolution;
uniform float uTimeScaled;
uniform float uXOffset;
uniform float uSize;
uniform vec3 uBaseColor;
uniform float uBoltBrightness;

#define OCTAVE_COUNT 6

// 预计算 rotate2d(0.45) * 2.0，避免在 6 层噪声循环中重复计算 cos/sin
const mat2 FBM_ROT = mat2(1.800894, -0.869931, 0.869931, 1.800894);

float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
    vec2 ip = floor(p);
    vec2 fp = fract(p);
    float a = hash12(ip);
    float b = hash12(ip + vec2(1.0, 0.0));
    float c = hash12(ip + vec2(0.0, 1.0));
    float d = hash12(ip + vec2(1.0, 1.0));

    vec2 t = fp * fp * (3.0 - 2.0 * fp);
    return mix(mix(a, b, t.x), mix(c, d, t.x), t.y);
}

float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < OCTAVE_COUNT; ++i) {
        value += amplitude * noise(p);
        p = FBM_ROT * p;
        amplitude *= 0.5;
    }
    return value;
}

void main() {
    vec2 uv = gl_FragCoord.xy / iResolution.xy;
    uv = 2.0 * uv - 1.0;
    uv.x *= iResolution.x / iResolution.y;
    uv.x += uXOffset;

    uv += 2.0 * fbm(uv * uSize + 0.8 * uTimeScaled) - 1.0;

    float dist = max(abs(uv.x), 0.002);
    vec3 col = uBaseColor * (uBoltBrightness / dist);
    gl_FragColor = vec4(col, 1.0);
}
`,Z=H({__name:"Lightning",props:{hue:{default:230},xOffset:{default:0},speed:{default:1},intensity:{default:1},size:{default:1},resolutionScale:{default:.6},maxFps:{default:60}},setup(y){const a=y,S=N("canvasRef"),w=o=>o-Math.floor(o),P=o=>{let e=w(o*.1031);return e*=e+33.33,e*=e+e,w(e)},C=(o,e,h)=>{const u=(o%360+360)%360/360,c=n=>{const g=(u*6+n)%6,p=Math.max(0,Math.min(1,Math.abs(g-3)-1));return h*(1-e+e*p)};return[c(0),c(4),c(2)]};let l=null,f=null;const O=()=>{var E;const o=S.value;if(!o)return;const e=o.getContext("webgl",{alpha:!1,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!1,powerPreference:"low-power"});if(!e){console.error("WebGL not supported");return}const h=(t,s)=>{const r=e.createShader(s);return r?(e.shaderSource(r,t),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(console.error("Shader compile error:",e.getShaderInfoLog(r)),e.deleteShader(r),null)):null},u=h(j,e.VERTEX_SHADER),c=h(Q,e.FRAGMENT_SHADER);if(!u||!c)return;const n=e.createProgram();if(!n)return;if(e.attachShader(n,u),e.attachShader(n,c),e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS)){console.error("Program linking error:",e.getProgramInfoLog(n));return}e.useProgram(n);const g=new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),p=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,p),e.bufferData(e.ARRAY_BUFFER,g,e.STATIC_DRAW);const _=e.getAttribLocation(n,"aPosition");e.enableVertexAttribArray(_),e.vertexAttribPointer(_,2,e.FLOAT,!1,0,0);const z=e.getUniformLocation(n,"iResolution"),U=e.getUniformLocation(n,"uTimeScaled"),I=e.getUniformLocation(n,"uXOffset"),k=e.getUniformLocation(n,"uSize"),W=e.getUniformLocation(n,"uBaseColor"),G=e.getUniformLocation(n,"uBoltBrightness"),L=()=>{const[t,s,r]=C(a.hue,.7,.8);e.uniform3f(W,t,s,r),e.uniform1f(I,a.xOffset),e.uniform1f(k,a.size)};f=L,L();let m=null;const R=()=>{const t=o.parentElement,s=Math.max((t==null?void 0:t.clientWidth)||window.innerWidth,300),r=Math.max((t==null?void 0:t.clientHeight)||window.innerHeight,300),F=Math.max(.3,Math.min(1,a.resolutionScale));o.width=Math.max(160,Math.round(s*F)),o.height=Math.max(160,Math.round(r*F)),e.viewport(0,0,o.width,o.height),e.uniform2f(z,o.width,o.height)},T=()=>{m!==null&&window.clearTimeout(m),m=window.setTimeout(R,120)};R(),window.addEventListener("resize",T);const A=typeof window<"u"&&!!((E=window.matchMedia)!=null&&E.call(window,"(prefers-reduced-motion: reduce)").matches),D=1e3/Math.max(15,Math.min(60,a.maxFps)),B=performance.now();let i=0,v=0,d=!1;const b=t=>{const s=(t-B)/1e3*a.speed,r=.07*P(s)*a.intensity;e.uniform1f(U,s),e.uniform1f(G,r),e.drawArrays(e.TRIANGLES,0,6)},x=t=>{d||(i=requestAnimationFrame(x),!(v&&t-v<D-1.5)&&(v=t,b(t)))};A?b(B+1200):i=requestAnimationFrame(x);const M=()=>{A||(document.hidden?(d=!0,i&&(cancelAnimationFrame(i),i=0)):d&&(d=!1,v=0,i=requestAnimationFrame(x)))};document.addEventListener("visibilitychange",M),l=()=>{var t;d=!0,i&&cancelAnimationFrame(i),m!==null&&window.clearTimeout(m),window.removeEventListener("resize",T),document.removeEventListener("visibilitychange",M),e.deleteBuffer(p),e.deleteShader(u),e.deleteShader(c),e.deleteProgram(n),(t=e.getExtension("WEBGL_lose_context"))==null||t.loseContext(),f=null}};return V(()=>{O()}),X(()=>{l==null||l(),l=null}),q(()=>[a.hue,a.xOffset,a.size],()=>{f==null||f()}),(o,e)=>(Y(),J("canvas",{ref_key:"canvasRef",ref:S,class:"w-full h-full block relative"},null,512))}}),ee=K(Z,[["__scopeId","data-v-50303353"]]);export{ee as default};
