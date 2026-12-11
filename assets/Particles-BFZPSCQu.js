import{T as K,a as T,V as f,R as Q,G as Z,P as $,M as ee}from"./Mesh-CwXV3WjE.js";import{d as te,cb as ae,r as ie,g as se,M as re,G as U,a as ne,o as oe,n as le,_ as ce}from"./index-DWE3Khhm.js";const ue=new T,me=new f,pe=new f;class de extends K{constructor(e,{near:i=.1,far:s=100,fov:a=45,aspect:c=1,left:r,right:l,bottom:M,top:j,zoom:B=1}={}){super(),Object.assign(this,{near:i,far:s,fov:a,aspect:c,left:r,right:l,bottom:M,top:j,zoom:B}),this.projectionMatrix=new T,this.viewMatrix=new T,this.projectionViewMatrix=new T,this.worldPosition=new f,this.type=r||l?"orthographic":"perspective",this.type==="orthographic"?this.orthographic():this.perspective()}perspective({near:e=this.near,far:i=this.far,fov:s=this.fov,aspect:a=this.aspect}={}){return Object.assign(this,{near:e,far:i,fov:s,aspect:a}),this.projectionMatrix.fromPerspective({fov:s*(Math.PI/180),aspect:a,near:e,far:i}),this.type="perspective",this}orthographic({near:e=this.near,far:i=this.far,left:s=this.left||-1,right:a=this.right||1,bottom:c=this.bottom||-1,top:r=this.top||1,zoom:l=this.zoom}={}){return Object.assign(this,{near:e,far:i,left:s,right:a,bottom:c,top:r,zoom:l}),s/=l,a/=l,c/=l,r/=l,this.projectionMatrix.fromOrthogonal({left:s,right:a,bottom:c,top:r,near:e,far:i}),this.type="orthographic",this}updateMatrixWorld(){return super.updateMatrixWorld(),this.viewMatrix.inverse(this.worldMatrix),this.worldMatrix.getTranslation(this.worldPosition),this.projectionViewMatrix.multiply(this.projectionMatrix,this.viewMatrix),this}updateProjectionMatrix(){return this.type==="perspective"?this.perspective():this.orthographic()}lookAt(e){return super.lookAt(e,!0),this}project(e){return e.applyMatrix4(this.viewMatrix),e.applyMatrix4(this.projectionMatrix),this}unproject(e){return e.applyMatrix4(ue.inverse(this.projectionMatrix)),e.applyMatrix4(this.worldMatrix),this}updateFrustum(){this.frustum||(this.frustum=[new f,new f,new f,new f,new f,new f]);const e=this.projectionViewMatrix;this.frustum[0].set(e[3]-e[0],e[7]-e[4],e[11]-e[8]).constant=e[15]-e[12],this.frustum[1].set(e[3]+e[0],e[7]+e[4],e[11]+e[8]).constant=e[15]+e[12],this.frustum[2].set(e[3]+e[1],e[7]+e[5],e[11]+e[9]).constant=e[15]+e[13],this.frustum[3].set(e[3]-e[1],e[7]-e[5],e[11]-e[9]).constant=e[15]-e[13],this.frustum[4].set(e[3]-e[2],e[7]-e[6],e[11]-e[10]).constant=e[15]-e[14],this.frustum[5].set(e[3]+e[2],e[7]+e[6],e[11]+e[10]).constant=e[15]+e[14];for(let i=0;i<6;i++){const s=1/this.frustum[i].distance();this.frustum[i].multiply(s),this.frustum[i].constant*=s}}frustumIntersectsMesh(e,i=e.worldMatrix){if(!e.geometry.attributes.position||((!e.geometry.bounds||e.geometry.bounds.radius===1/0)&&e.geometry.computeBoundingSphere(),!e.geometry.bounds))return!0;const s=me;s.copy(e.geometry.bounds.center),s.applyMatrix4(i);const a=e.geometry.bounds.radius*i.getMaxScaleOnAxis();return this.frustumIntersectsSphere(s,a)}frustumIntersectsSphere(e,i){const s=pe;for(let a=0;a<6;a++){const c=this.frustum[a];if(s.copy(c).dot(e)+c.constant<-i)return!1}return!0}}const fe=`
  attribute vec3 position;
  attribute vec4 random;
  attribute vec3 color;
  
  uniform mat4 modelMatrix;
  uniform mat4 viewMatrix;
  uniform mat4 projectionMatrix;
  uniform float uTime;
  uniform float uSpread;
  uniform float uBaseSize;
  uniform float uSizeRandomness;
  
  varying vec4 vRandom;
  varying vec3 vColor;
  
  void main() {
    vRandom = random;
    vColor = color;
    
    vec3 pos = position * uSpread;
    pos.z *= 10.0;
    
    vec4 mPos = modelMatrix * vec4(pos, 1.0);
    float t = uTime;
    mPos.x += sin(t * random.z + 6.28 * random.w) * mix(0.1, 1.5, random.x);
    mPos.y += sin(t * random.y + 6.28 * random.x) * mix(0.1, 1.5, random.w);
    mPos.z += sin(t * random.w + 6.28 * random.y) * mix(0.1, 1.5, random.z);
    
    vec4 mvPos = viewMatrix * mPos;
    gl_PointSize = (uBaseSize * (1.0 + uSizeRandomness * (random.x - 0.5))) / max(length(mvPos.xyz), 0.1);
    gl_Position = projectionMatrix * mvPos;
  }
`,he=`
  precision highp float;
  
  uniform float uTime;
  uniform float uAlphaParticles;
  varying vec4 vRandom;
  varying vec3 vColor;
  
  void main() {
    vec2 uv = gl_PointCoord.xy;
    vec2 centered = uv - vec2(0.5);
    float d2 = dot(centered, centered);
    // 丢弃粒子圆外 21.5% 的透明角像素，减少无效混合写入带宽
    if (d2 > 0.25) {
      discard;
    }

    vec3 rgb = vColor + 0.2 * sin(uv.yxx + uTime + vRandom.y * 6.28);
    if (uAlphaParticles < 0.5) {
      gl_FragColor = vec4(rgb, 1.0);
    } else {
      float circle = smoothstep(0.5, 0.4, sqrt(d2)) * 0.8;
      gl_FragColor = vec4(rgb, circle);
    }
  }
`,ve=te({__name:"Particles",props:{particleCount:{default:200},particleSpread:{default:10},speed:{default:.1},particleColors:{default:()=>["#ffffff"]},moveParticlesOnHover:{type:Boolean,default:!1},particleHoverFactor:{default:1},alphaParticles:{type:Boolean,default:!1},particleBaseSize:{default:100},sizeRandomness:{default:1},cameraDistance:{default:20},disableRotation:{type:Boolean,default:!1},className:{default:""},resolutionScale:{default:.75},maxFps:{default:60}},setup(_){const e=_,i=ae("containerRef"),s=ie({x:0,y:0});let a=null,c=null,r=null,l=null,M=null;const j=["#ffffff","#ffffff","#ffffff"],B=t=>{t=t.replace(/^#/,""),t.length===3&&(t=t.split("").map(w=>w+w).join(""));const h=parseInt(t,16),n=(h>>16&255)/255,v=(h>>8&255)/255,z=(h&255)/255;return[n,v,z]},X=()=>{if(!l)return;const t=Math.max(.4,Math.min(1,e.resolutionScale));l.uniforms.uSpread.value=e.particleSpread,l.uniforms.uBaseSize.value=e.particleBaseSize*t,l.uniforms.uSizeRandomness.value=e.sizeRandomness,l.uniforms.uAlphaParticles.value=e.alphaParticles?1:0},A=()=>{var N;const t=i.value;if(!t)return;const h=Math.max(.4,Math.min(1,e.resolutionScale));a=new Q({depth:!1,stencil:!1,alpha:!0,antialias:!1,dpr:1,powerPreference:"low-power"});const n=a.gl;t.appendChild(n.canvas),n.clearColor(0,0,0,0),n.canvas.style.width="100%",n.canvas.style.height="100%",n.canvas.style.display="block",n.canvas.style.position="absolute",n.canvas.style.top="0",n.canvas.style.left="0",c=new de(n,{fov:15}),c.position.set(0,0,e.cameraDistance);let v=null,z=t.getBoundingClientRect();const w=()=>{var C,D;if(!t||!a||!c)return;const o=((C=t.parentElement)==null?void 0:C.offsetWidth)||t.offsetWidth||window.innerWidth,u=((D=t.parentElement)==null?void 0:D.offsetHeight)||t.offsetHeight||window.innerHeight,p=Math.max(o,300),d=Math.max(u,300),y=Math.max(160,Math.round(p*h)),P=Math.max(160,Math.round(d*h));a.setSize(y,P),c.perspective({aspect:p/d}),n.canvas.style.width="100%",n.canvas.style.height="100%",z=t.getBoundingClientRect()},E=()=>{v!==null&&window.clearTimeout(v),v=window.setTimeout(w,120)};window.addEventListener("resize",E,!1),w();const I=o=>{const u=z;if(!u.width||!u.height)return;const p=(o.clientX-u.left)/u.width*2-1,d=-((o.clientY-u.top)/u.height*2-1);s.value={x:p,y:d}};e.moveParticlesOnHover&&t.addEventListener("mousemove",I,{passive:!0});const S=e.particleCount,O=new Float32Array(S*3),L=new Float32Array(S*4),V=new Float32Array(S*3),W=e.particleColors&&e.particleColors.length>0?e.particleColors:j;for(let o=0;o<S;o++){let u,p,d,y;do u=Math.random()*2-1,p=Math.random()*2-1,d=Math.random()*2-1,y=u*u+p*p+d*d;while(y>1||y===0);const P=Math.cbrt(Math.random());O.set([u*P,p*P,d*P],o*3),L.set([Math.random(),Math.random(),Math.random(),Math.random()],o*4);const C=B(W[Math.floor(Math.random()*W.length)]);V.set(C,o*3)}const Y=new Z(n,{position:{size:3,data:O},random:{size:4,data:L},color:{size:3,data:V}});l=new $(n,{vertex:fe,fragment:he,uniforms:{uTime:{value:0},uSpread:{value:e.particleSpread},uBaseSize:{value:e.particleBaseSize*h},uSizeRandomness:{value:e.sizeRandomness},uAlphaParticles:{value:e.alphaParticles?1:0}},transparent:!0,depthTest:!1}),r=new ee(n,{mode:n.POINTS,geometry:Y,program:l});const k=typeof window<"u"&&!!((N=window.matchMedia)!=null&&N.call(window,"(prefers-reduced-motion: reduce)").matches),J=1e3/Math.max(15,Math.min(60,e.maxFps));let m=0,R=performance.now(),b=0,g=0,x=!1;const q=o=>{const u=Math.min(o-R,50);R=o,g+=u*e.speed,l&&(l.uniforms.uTime.value=g*.001),r&&(e.moveParticlesOnHover?(r.position.x=-s.value.x*e.particleHoverFactor,r.position.y=-s.value.y*e.particleHoverFactor):(r.position.x=0,r.position.y=0),e.disableRotation||(r.rotation.x=Math.sin(g*2e-4)*.1,r.rotation.y=Math.cos(g*5e-4)*.15,r.rotation.z=g*6e-4)),a&&c&&r&&a.render({scene:r,camera:c})},F=o=>{x||(m=requestAnimationFrame(F),!(b&&o-b<J-1.5)&&(b=o,q(o)))};k?q(R):m=requestAnimationFrame(F);const G=()=>{k||(document.hidden?(x=!0,m&&(cancelAnimationFrame(m),m=0)):x&&(x=!1,R=performance.now(),b=0,m=requestAnimationFrame(F)))};document.addEventListener("visibilitychange",G),M=()=>{var o;x=!0,m&&(cancelAnimationFrame(m),m=0),v!==null&&(window.clearTimeout(v),v=null),window.removeEventListener("resize",E),document.removeEventListener("visibilitychange",G),t.removeEventListener("mousemove",I),n.canvas.parentNode===t&&t.removeChild(n.canvas),(o=n.getExtension("WEBGL_lose_context"))==null||o.loseContext(),a=null,c=null,r=null,l=null}},H=()=>{M==null||M(),M=null};return se(()=>{A()}),re(()=>{H()}),U(()=>[e.particleCount,e.particleColors,e.moveParticlesOnHover],()=>{H(),A()},{deep:!0}),U(()=>[e.particleSpread,e.particleBaseSize,e.sizeRandomness,e.alphaParticles],()=>{X()}),(t,h)=>(oe(),ne("div",{ref_key:"containerRef",ref:i,class:le([t.className,"relative"])},null,2))}}),ge=ce(ve,[["__scopeId","data-v-86cd776d"]]);export{ge as default};
