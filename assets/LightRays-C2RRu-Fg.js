import{R as j,P as J,M as K}from"./Mesh-CwXV3WjE.js";import{T as Q}from"./Triangle-64ffRKNB.js";import{d as Z,cb as ee,r as s,c as V,g as ae,G as B,M as te,a as oe,o as ne,n as le,I as re}from"./index-DWE3Khhm.js";const ie=`
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`,se=`precision highp float;

uniform float iTime;
uniform vec2  iResolution;

uniform vec2  rayPos;
uniform vec2  rayDir;
uniform vec3  raysColor;
uniform float raysSpeed;
uniform float lightSpread;
uniform float rayLength;
uniform float pulsating;
uniform float fadeDistance;
uniform float saturation;
uniform float noiseAmount;
uniform float distortion;

float noise(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

void main() {
  vec2 coord = vec2(gl_FragCoord.x, iResolution.y - gl_FragCoord.y);

  // 两条光束共用同一份距离、衰减与角度计算，减少一半几何与 pow 开销
  vec2 sourceToCoord = coord - rayPos;
  float dist = length(sourceToCoord);
  float maxDistance = iResolution.x * rayLength;
  float lengthFalloff = clamp((maxDistance - dist) / max(maxDistance, 1.0), 0.0, 1.0);

  if (lengthFalloff <= 0.0005) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec2 dirNorm = sourceToCoord / max(dist, 0.0001);
  float cosAngle = dot(dirNorm, rayDir);
  float distortedAngle = cosAngle;
  if (abs(distortion) > 0.0001) {
    distortedAngle += distortion * sin(iTime * 2.0 + dist * 0.01) * 0.2;
  }

  if (distortedAngle <= 0.0) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float spreadFactor = pow(distortedAngle, 1.0 / max(lightSpread, 0.001));
  float fadeMax = max(iResolution.x * fadeDistance, 1.0);
  float fadeFalloff = clamp((fadeMax - dist) / fadeMax, 0.5, 1.0);
  float commonFactor = lengthFalloff * fadeFalloff * spreadFactor;

  float s1 = 1.5 * raysSpeed;
  float s2 = 1.1 * raysSpeed;
  float pulse1 = pulsating > 0.5 ? (0.8 + 0.2 * sin(iTime * s1 * 3.0)) : 1.0;
  float pulse2 = pulsating > 0.5 ? (0.8 + 0.2 * sin(iTime * s2 * 3.0)) : 1.0;

  float base1 = clamp(
    (0.45 + 0.15 * sin(distortedAngle * 36.2214 + iTime * s1)) +
    (0.3 + 0.2 * cos(-distortedAngle * 21.11349 + iTime * s1)),
    0.0, 1.0
  );
  float base2 = clamp(
    (0.45 + 0.15 * sin(distortedAngle * 22.3991 + iTime * s2)) +
    (0.3 + 0.2 * cos(-distortedAngle * 18.0234 + iTime * s2)),
    0.0, 1.0
  );

  float totalRay = commonFactor * (base1 * pulse1 * 0.65 + base2 * pulse2 * 0.55);
  // 适度提亮体积光核心并避免在低透明度下灰暗发闷
  float glow = pow(clamp(totalRay, 0.0, 1.0), 0.85) * 1.35;
  vec3 rgb = vec3(glow);

  if (noiseAmount > 0.0001) {
    float n = noise(coord * 0.01 + iTime * 0.1);
    rgb *= (1.0 - noiseAmount + noiseAmount * n);
  }

  float brightness = 1.0 - (coord.y / iResolution.y);
  rgb.r *= 0.35 + brightness * 0.65;
  rgb.g *= 0.52 + brightness * 0.48;
  rgb.b *= 0.62 + brightness * 0.38;

  if (abs(saturation - 1.0) > 0.001) {
    float gray = dot(rgb, vec3(0.299, 0.587, 0.114));
    rgb = mix(vec3(gray), rgb, saturation);
  }

  rgb = clamp(rgb * raysColor, 0.0, 1.0);
  gl_FragColor = vec4(rgb, 1.0);
}`,fe=Z({__name:"LightRays",props:{raysOrigin:{default:"top-center"},raysColor:{default:"#ffffff"},raysSpeed:{default:1},lightSpread:{default:1},rayLength:{default:2},pulsating:{type:Boolean,default:!1},fadeDistance:{default:1},saturation:{default:1},followMouse:{type:Boolean,default:!0},mouseInfluence:{default:.1},noiseAmount:{default:0},distortion:{default:0},className:{default:""},resolutionScale:{default:.45},maxFps:{default:60}},setup(X){const a=X,l=ee("containerRef"),h=s(null),p=s(null),T=s({x:.5,y:.5}),u=s({x:.5,y:.5}),L=s([0,1]),r=s(null),C=s(null),d=s(null),M=s(!1),w=s(null),D=s(null),G=V(()=>Y(a.raysColor)),N=V(()=>a.pulsating?1:0),Y=e=>{const t=/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(e);return t?[parseInt(t[1],16)/255,parseInt(t[2],16)/255,parseInt(t[3],16)/255]:[1,1,1]},W=(e,t,o)=>{switch(e){case"top-left":return{anchor:[0,-.2*o],dir:[0,1]};case"top-right":return{anchor:[t,-.2*o],dir:[0,1]};case"left":return{anchor:[-.2*t,.5*o],dir:[1,0]};case"right":return{anchor:[(1+.2)*t,.5*o],dir:[-1,0]};case"bottom-left":return{anchor:[0,(1+.2)*o],dir:[0,-1]};case"bottom-center":return{anchor:[.5*t,(1+.2)*o],dir:[0,-1]};case"bottom-right":return{anchor:[t,(1+.2)*o],dir:[0,-1]};default:return{anchor:[.5*t,-.2*o],dir:[0,1]}}},I=(e,t,o,n,y,P,f)=>{if(!a.followMouse||f<=0)return e;const b=y*o-t[0],R=P*n-t[1],A=Math.hypot(b,R);if(A<1e-5)return e;const m=e[0]*(1-f)+b/A*f,v=e[1]*(1-f)+R/A*f,F=Math.hypot(m,v)||1;return[m/F,v/F]},H=(()=>{let e=null;return t=>{e!==null&&clearTimeout(e),e=window.setTimeout(()=>{t(),e=null},120)}})(),$=async()=>{var e;if(l.value&&(await re(),!!l.value))try{const t=new j({dpr:1,alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"low-power"});p.value=t;const o=t.gl;for(o.canvas.style.width="100%",o.canvas.style.height="100%",o.canvas.style.display="block";l.value.firstChild;)l.value.removeChild(l.value.firstChild);l.value.appendChild(o.canvas);const n={iTime:{value:0},iResolution:{value:[1,1]},rayPos:{value:[0,0]},rayDir:{value:[0,1]},raysColor:{value:G.value},raysSpeed:{value:a.raysSpeed},lightSpread:{value:a.lightSpread},rayLength:{value:a.rayLength},pulsating:{value:N.value},fadeDistance:{value:a.fadeDistance},saturation:{value:a.saturation},noiseAmount:{value:a.noiseAmount},distortion:{value:a.distortion}};h.value=n;const y=new Q(o),P=new J(o,{vertex:ie,fragment:se,uniforms:n}),f=new K(o,{geometry:y,program:P});C.value=f;const b=()=>{if(!l.value||!t)return;const i=Math.max(.25,Math.min(1,a.resolutionScale)),{clientWidth:g,clientHeight:z}=l.value,x=Math.max(160,Math.round(g*i)),S=Math.max(160,Math.round(z*i));t.setSize(x,S),o.canvas.style.width="100%",o.canvas.style.height="100%",n.iResolution.value=[x,S];const{anchor:q,dir:U}=W(a.raysOrigin,x,S);L.value=U,n.rayPos.value=q,n.rayDir.value=I(U,q,x,S,u.value.x,u.value.y,a.mouseInfluence)},R=typeof window<"u"&&!!((e=window.matchMedia)!=null&&e.call(window,"(prefers-reduced-motion: reduce)").matches),A=1e3/Math.max(15,Math.min(60,a.maxFps));let m=0,v=!1;const F=i=>{if(!(!p.value||!h.value||!C.value)){if(n.iTime.value=i*.001,a.followMouse&&a.mouseInfluence>0){u.value.x=u.value.x*.92+T.value.x*(1-.92),u.value.y=u.value.y*.92+T.value.y*(1-.92);const[z,x]=n.iResolution.value;n.rayDir.value=I(L.value,n.rayPos.value,z,x,u.value.x,u.value.y,a.mouseInfluence)}t.render({scene:f})}},E=i=>{if(!p.value||!h.value||!C.value||!M.value||v){r.value=null;return}if(r.value=requestAnimationFrame(E),!(m&&i-m<A-1.5)){m=i;try{F(i)}catch(g){console.warn("WebGL rendering error:",g),r.value&&(cancelAnimationFrame(r.value),r.value=null)}}},k=()=>{R||(document.hidden?(v=!0,r.value&&(cancelAnimationFrame(r.value),r.value=null)):v&&M.value&&(v=!1,m=0,r.value=requestAnimationFrame(E)))},O=()=>{H(b)};window.addEventListener("resize",O,{passive:!0}),document.addEventListener("visibilitychange",k),b(),R?F(1e3):r.value=requestAnimationFrame(E),d.value=()=>{if(v=!0,r.value&&(cancelAnimationFrame(r.value),r.value=null),window.removeEventListener("resize",O),document.removeEventListener("visibilitychange",k),D.value&&(clearTimeout(D.value),D.value=null),t)try{const i=t.gl.canvas,g=t.gl.getExtension("WEBGL_lose_context");g&&g.loseContext(),i&&i.parentNode&&i.parentNode.removeChild(i)}catch(i){console.warn("Error during WebGL cleanup:",i)}p.value=null,h.value=null,C.value=null}}catch(t){console.error("Failed to initialize WebGL:",t)}};let c=null;const _=e=>{!l.value||!p.value||c||(c=requestAnimationFrame(()=>{if(!l.value)return;const t=l.value.getBoundingClientRect(),o=(e.clientX-t.left)/t.width,n=(e.clientY-t.top)/t.height;T.value={x:o,y:n},c=null}))};return ae(()=>{l.value&&(w.value=new IntersectionObserver(e=>{const t=e[0];M.value=t.isIntersecting},{threshold:.1,rootMargin:"50px"}),w.value.observe(l.value))}),B(M,e=>{e&&l.value?(d.value&&(d.value(),d.value=null),$()):!e&&d.value&&r.value&&(cancelAnimationFrame(r.value),r.value=null)}),B([()=>a.raysColor,()=>a.raysSpeed,()=>a.lightSpread,()=>a.raysOrigin,()=>a.rayLength,()=>a.pulsating,()=>a.fadeDistance,()=>a.saturation,()=>a.mouseInfluence,()=>a.noiseAmount,()=>a.distortion],()=>{if(!h.value||!l.value||!p.value)return;const e=h.value;e.raysColor.value=G.value,e.raysSpeed.value=a.raysSpeed,e.lightSpread.value=a.lightSpread,e.rayLength.value=a.rayLength,e.pulsating.value=N.value,e.fadeDistance.value=a.fadeDistance,e.saturation.value=a.saturation,e.noiseAmount.value=a.noiseAmount,e.distortion.value=a.distortion;const[t,o]=e.iResolution.value,{anchor:n,dir:y}=W(a.raysOrigin,t,o);L.value=y,e.rayPos.value=n,e.rayDir.value=I(y,n,t,o,u.value.x,u.value.y,a.mouseInfluence)},{flush:"post"}),B(()=>a.followMouse,e=>{e?window.addEventListener("mousemove",_,{passive:!0}):(window.removeEventListener("mousemove",_),c&&(cancelAnimationFrame(c),c=null))},{immediate:!0}),te(()=>{w.value&&(w.value.disconnect(),w.value=null),d.value&&(d.value(),d.value=null),c&&(cancelAnimationFrame(c),c=null),window.removeEventListener("mousemove",_)}),(e,t)=>(ne(),oe("div",{ref_key:"containerRef",ref:l,class:le(["w-full h-full relative pointer-events-none z-[3] overflow-hidden",e.className])},null,2))}});export{fe as default};
