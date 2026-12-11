var Ge=Object.defineProperty;var We=(e,t,i)=>t in e?Ge(e,t,{enumerable:!0,configurable:!0,writable:!0,value:i}):e[t]=i;var d=(e,t,i)=>We(e,typeof t!="symbol"?t+"":t,i);import{V as w,U as X,S as C,D as Ve,a as qe,b as Xe,c as Ye,W as V,L as ne,B as oe,d as b,e as he,C as je,M as re,f as G,g as se,h as Q,i as N,F as $e,N as J,R as Pe,P as Re,j as Ue,k as Ae,E as fe,l as _e,T as Be,m as Ke,n as ye,o as ae,p as _,q as Ze,r as Qe,s as Je,t as et,u as tt,I as Te,v as Z,w as F,x as be}from"./three.module-gi1hcZNz.js";import{d as it,cb as st,g as rt,M as nt,G as at,a as ot,o as lt,_ as ut}from"./index-DWE3Khhm.js";/**
 * postprocessing v6.37.7 build Mon Aug 04 2025
 * https://github.com/pmndrs/postprocessing
 * Copyright 2015-2025 Raoul van Rüschen
 * @license Zlib
 */var ue=1/1e3,ct=1e3,ht=class{constructor(){this.startTime=performance.now(),this.previousTime=0,this.currentTime=0,this._delta=0,this._elapsed=0,this._fixedDelta=1e3/60,this.timescale=1,this.useFixedDelta=!1,this._autoReset=!1}get autoReset(){return this._autoReset}set autoReset(e){typeof document<"u"&&document.hidden!==void 0&&(e?document.addEventListener("visibilitychange",this):document.removeEventListener("visibilitychange",this),this._autoReset=e)}get delta(){return this._delta*ue}get fixedDelta(){return this._fixedDelta*ue}set fixedDelta(e){this._fixedDelta=e*ct}get elapsed(){return this._elapsed*ue}update(e){this.useFixedDelta?this._delta=this.fixedDelta:(this.previousTime=this.currentTime,this.currentTime=(e!==void 0?e:performance.now())-this.startTime,this._delta=this.currentTime-this.previousTime),this._delta*=this.timescale,this._elapsed+=this._delta}reset(){this._delta=0,this._elapsed=0,this.currentTime=performance.now()-this.startTime}getDelta(){return this.delta}getElapsed(){return this.elapsed}handleEvent(e){document.hidden||(this.currentTime=performance.now()-this.startTime)}dispose(){this.autoReset=!1}},dt=(()=>{const e=new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),t=new Float32Array([0,0,2,0,0,2]),i=new Ke;return i.setAttribute("position",new ye(e,3)),i.setAttribute("uv",new ye(t,2)),i})(),O=class de{static get fullscreenGeometry(){return dt}constructor(t="Pass",i=new he,s=new je){this.name=t,this.renderer=null,this.scene=i,this.camera=s,this.screen=null,this.rtt=!0,this.needsSwap=!0,this.needsDepthTexture=!1,this.enabled=!0}get renderToScreen(){return!this.rtt}set renderToScreen(t){if(this.rtt===t){const i=this.fullscreenMaterial;i!==null&&(i.needsUpdate=!0),this.rtt=!t}}set mainScene(t){}set mainCamera(t){}setRenderer(t){this.renderer=t}isEnabled(){return this.enabled}setEnabled(t){this.enabled=t}get fullscreenMaterial(){return this.screen!==null?this.screen.material:null}set fullscreenMaterial(t){let i=this.screen;i!==null?i.material=t:(i=new re(de.fullscreenGeometry,t),i.frustumCulled=!1,this.scene===null&&(this.scene=new he),this.scene.add(i),this.screen=i)}getFullscreenMaterial(){return this.fullscreenMaterial}setFullscreenMaterial(t){this.fullscreenMaterial=t}getDepthTexture(){return null}setDepthTexture(t,i=oe){}render(t,i,s,n,a){throw new Error("Render method not implemented!")}setSize(t,i){}initialize(t,i,s){}dispose(){for(const t of Object.keys(this)){const i=this[t];(i instanceof V||i instanceof _e||i instanceof Be||i instanceof de)&&this[t].dispose()}this.fullscreenMaterial!==null&&this.fullscreenMaterial.dispose()}},ft=class extends O{constructor(){super("ClearMaskPass",null,null),this.needsSwap=!1}render(e,t,i,s,n){const a=e.state.buffers.stencil;a.setLocked(!1),a.setTest(!1)}},pt=`#include <common>
#include <dithering_pars_fragment>
#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;
#else
uniform lowp sampler2D inputBuffer;
#endif
uniform float opacity;varying vec2 vUv;void main(){vec4 texel=texture2D(inputBuffer,vUv);gl_FragColor=opacity*texel;
#include <colorspace_fragment>
#include <dithering_fragment>
}`,ze="varying vec2 vUv;void main(){vUv=position.xy*0.5+0.5;gl_Position=vec4(position.xy,1.0,1.0);}",Ce=class extends N{constructor(){super({name:"CopyMaterial",uniforms:{inputBuffer:new b(null),opacity:new b(1)},blending:J,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:pt,vertexShader:ze})}set inputBuffer(e){this.uniforms.inputBuffer.value=e}setInputBuffer(e){this.uniforms.inputBuffer.value=e}getOpacity(e){return this.uniforms.opacity.value}setOpacity(e){this.uniforms.opacity.value=e}},vt=class extends O{constructor(e,t=!0){super("CopyPass"),this.fullscreenMaterial=new Ce,this.needsSwap=!1,this.renderTarget=e,e===void 0&&(this.renderTarget=new V(1,1,{minFilter:ne,magFilter:ne,stencilBuffer:!1,depthBuffer:!1}),this.renderTarget.texture.name="CopyPass.Target"),this.autoResize=t}get resize(){return this.autoResize}set resize(e){this.autoResize=e}get texture(){return this.renderTarget.texture}getTexture(){return this.renderTarget.texture}setAutoResizeEnabled(e){this.autoResize=e}render(e,t,i,s,n){this.fullscreenMaterial.inputBuffer=t.texture,e.setRenderTarget(this.renderToScreen?null:this.renderTarget),e.render(this.scene,this.camera)}setSize(e,t){this.autoResize&&this.renderTarget.setSize(e,t)}initialize(e,t,i){i!==void 0&&(this.renderTarget.texture.type=i,i!==X?this.fullscreenMaterial.defines.FRAMEBUFFER_PRECISION_HIGH="1":e!==null&&e.outputColorSpace===C&&(this.renderTarget.texture.colorSpace=C))}},Me=new G,De=class extends O{constructor(e=!0,t=!0,i=!1){super("ClearPass",null,null),this.needsSwap=!1,this.color=e,this.depth=t,this.stencil=i,this.overrideClearColor=null,this.overrideClearAlpha=-1}setClearFlags(e,t,i){this.color=e,this.depth=t,this.stencil=i}getOverrideClearColor(){return this.overrideClearColor}setOverrideClearColor(e){this.overrideClearColor=e}getOverrideClearAlpha(){return this.overrideClearAlpha}setOverrideClearAlpha(e){this.overrideClearAlpha=e}render(e,t,i,s,n){const a=this.overrideClearColor,o=this.overrideClearAlpha,h=e.getClearAlpha(),p=a!==null,v=o>=0;p?(e.getClearColor(Me),e.setClearColor(a,v?o:h)):v&&e.setClearAlpha(o),e.setRenderTarget(this.renderToScreen?null:t),e.clear(this.color,this.depth,this.stencil),p?e.setClearColor(Me,h):v&&e.setClearAlpha(h)}},mt=class extends O{constructor(e,t){super("MaskPass",e,t),this.needsSwap=!1,this.clearPass=new De(!1,!1,!0),this.inverse=!1}set mainScene(e){this.scene=e}set mainCamera(e){this.camera=e}get inverted(){return this.inverse}set inverted(e){this.inverse=e}get clear(){return this.clearPass.enabled}set clear(e){this.clearPass.enabled=e}getClearPass(){return this.clearPass}isInverted(){return this.inverted}setInverted(e){this.inverted=e}render(e,t,i,s,n){const a=e.getContext(),o=e.state.buffers,h=this.scene,p=this.camera,v=this.clearPass,R=this.inverted?0:1,T=1-R;o.color.setMask(!1),o.depth.setMask(!1),o.color.setLocked(!0),o.depth.setLocked(!0),o.stencil.setTest(!0),o.stencil.setOp(a.REPLACE,a.REPLACE,a.REPLACE),o.stencil.setFunc(a.ALWAYS,R,4294967295),o.stencil.setClear(T),o.stencil.setLocked(!0),this.clearPass.enabled&&(this.renderToScreen?v.render(e,null):(v.render(e,t),v.render(e,i))),this.renderToScreen?(e.setRenderTarget(null),e.render(h,p)):(e.setRenderTarget(t),e.render(h,p),e.setRenderTarget(i),e.render(h,p)),o.color.setLocked(!1),o.depth.setLocked(!1),o.stencil.setLocked(!1),o.stencil.setFunc(a.EQUAL,1,4294967295),o.stencil.setOp(a.KEEP,a.KEEP,a.KEEP),o.stencil.setLocked(!0)}},gt=class{constructor(e=null,{depthBuffer:t=!0,stencilBuffer:i=!1,multisampling:s=0,frameBufferType:n}={}){this.renderer=null,this.inputBuffer=this.createBuffer(t,i,n,s),this.outputBuffer=this.inputBuffer.clone(),this.copyPass=new vt,this.depthTexture=null,this.passes=[],this.timer=new ht,this.autoRenderToScreen=!0,this.setRenderer(e)}get multisampling(){return this.inputBuffer.samples||0}set multisampling(e){const t=this.inputBuffer,i=this.multisampling;i>0&&e>0?(this.inputBuffer.samples=e,this.outputBuffer.samples=e,this.inputBuffer.dispose(),this.outputBuffer.dispose()):i!==e&&(this.inputBuffer.dispose(),this.outputBuffer.dispose(),this.inputBuffer=this.createBuffer(t.depthBuffer,t.stencilBuffer,t.texture.type,e),this.inputBuffer.depthTexture=this.depthTexture,this.outputBuffer=this.inputBuffer.clone())}getTimer(){return this.timer}getRenderer(){return this.renderer}setRenderer(e){if(this.renderer=e,e!==null){const t=e.getSize(new w),i=e.getContext().getContextAttributes().alpha,s=this.inputBuffer.texture.type;s===X&&e.outputColorSpace===C&&(this.inputBuffer.texture.colorSpace=C,this.outputBuffer.texture.colorSpace=C,this.inputBuffer.dispose(),this.outputBuffer.dispose()),e.autoClear=!1,this.setSize(t.width,t.height);for(const n of this.passes)n.initialize(e,i,s)}}replaceRenderer(e,t=!0){const i=this.renderer,s=i.domElement.parentNode;return this.setRenderer(e),t&&s!==null&&(s.removeChild(i.domElement),s.appendChild(e.domElement)),i}createDepthTexture(){const e=this.depthTexture=new Ve;return this.inputBuffer.depthTexture=e,this.inputBuffer.dispose(),this.inputBuffer.stencilBuffer?(e.format=qe,e.type=Xe):e.type=Ye,e}deleteDepthTexture(){if(this.depthTexture!==null){this.depthTexture.dispose(),this.depthTexture=null,this.inputBuffer.depthTexture=null,this.inputBuffer.dispose();for(const e of this.passes)e.setDepthTexture(null)}}createBuffer(e,t,i,s){const n=this.renderer,a=n===null?new w:n.getDrawingBufferSize(new w),o={minFilter:ne,magFilter:ne,stencilBuffer:t,depthBuffer:e,type:i},h=new V(a.width,a.height,o);return s>0&&(h.ignoreDepthForMultisampleCopy=!1,h.samples=s),i===X&&n!==null&&n.outputColorSpace===C&&(h.texture.colorSpace=C),h.texture.name="EffectComposer.Buffer",h.texture.generateMipmaps=!1,h}setMainScene(e){for(const t of this.passes)t.mainScene=e}setMainCamera(e){for(const t of this.passes)t.mainCamera=e}addPass(e,t){const i=this.passes,s=this.renderer,n=s.getDrawingBufferSize(new w),a=s.getContext().getContextAttributes().alpha,o=this.inputBuffer.texture.type;if(e.setRenderer(s),e.setSize(n.width,n.height),e.initialize(s,a,o),this.autoRenderToScreen&&(i.length>0&&(i[i.length-1].renderToScreen=!1),e.renderToScreen&&(this.autoRenderToScreen=!1)),t!==void 0?i.splice(t,0,e):i.push(e),this.autoRenderToScreen&&(i[i.length-1].renderToScreen=!0),e.needsDepthTexture||this.depthTexture!==null)if(this.depthTexture===null){const h=this.createDepthTexture();for(e of i)e.setDepthTexture(h)}else e.setDepthTexture(this.depthTexture)}removePass(e){const t=this.passes,i=t.indexOf(e);if(i!==-1&&t.splice(i,1).length>0){if(this.depthTexture!==null){const a=(h,p)=>h||p.needsDepthTexture;t.reduce(a,!1)||(e.getDepthTexture()===this.depthTexture&&e.setDepthTexture(null),this.deleteDepthTexture())}this.autoRenderToScreen&&i===t.length&&(e.renderToScreen=!1,t.length>0&&(t[t.length-1].renderToScreen=!0))}}removeAllPasses(){const e=this.passes;this.deleteDepthTexture(),e.length>0&&(this.autoRenderToScreen&&(e[e.length-1].renderToScreen=!1),this.passes=[])}render(e){const t=this.renderer,i=this.copyPass;let s=this.inputBuffer,n=this.outputBuffer,a=!1,o,h,p;e===void 0&&(this.timer.update(),e=this.timer.getDelta());for(const v of this.passes)v.enabled&&(v.render(t,s,n,e,a),v.needsSwap&&(a&&(i.renderToScreen=v.renderToScreen,o=t.getContext(),h=t.state.buffers.stencil,h.setFunc(o.NOTEQUAL,1,4294967295),i.render(t,s,n,e,a),h.setFunc(o.EQUAL,1,4294967295)),p=s,s=n,n=p),v instanceof mt?a=!0:v instanceof ft&&(a=!1))}setSize(e,t,i){const s=this.renderer,n=s.getSize(new w);(e===void 0||t===void 0)&&(e=n.width,t=n.height),(n.width!==e||n.height!==t)&&s.setSize(e,t,i);const a=s.getDrawingBufferSize(new w);this.inputBuffer.setSize(a.width,a.height),this.outputBuffer.setSize(a.width,a.height);for(const o of this.passes)o.setSize(a.width,a.height)}reset(){this.dispose(),this.autoRenderToScreen=!0}dispose(){for(const e of this.passes)e.dispose();this.passes=[],this.inputBuffer!==null&&this.inputBuffer.dispose(),this.outputBuffer!==null&&this.outputBuffer.dispose(),this.deleteDepthTexture(),this.copyPass.dispose(),this.timer.dispose(),O.fullscreenGeometry.dispose()}},q={NONE:0,DEPTH:1,CONVOLUTION:2},x={FRAGMENT_HEAD:"FRAGMENT_HEAD",FRAGMENT_MAIN_UV:"FRAGMENT_MAIN_UV",FRAGMENT_MAIN_IMAGE:"FRAGMENT_MAIN_IMAGE",VERTEX_HEAD:"VERTEX_HEAD",VERTEX_MAIN_SUPPORT:"VERTEX_MAIN_SUPPORT"},xt=class{constructor(){this.shaderParts=new Map([[x.FRAGMENT_HEAD,null],[x.FRAGMENT_MAIN_UV,null],[x.FRAGMENT_MAIN_IMAGE,null],[x.VERTEX_HEAD,null],[x.VERTEX_MAIN_SUPPORT,null]]),this.defines=new Map,this.uniforms=new Map,this.blendModes=new Map,this.extensions=new Set,this.attributes=q.NONE,this.varyings=new Set,this.uvTransformation=!1,this.readDepth=!1,this.colorSpace=Ue}},ce=!1,we=class{constructor(e=null){this.originalMaterials=new Map,this.material=null,this.materials=null,this.materialsBackSide=null,this.materialsDoubleSide=null,this.materialsFlatShaded=null,this.materialsFlatShadedBackSide=null,this.materialsFlatShadedDoubleSide=null,this.setMaterial(e),this.meshCount=0,this.replaceMaterial=t=>{if(t.isMesh){let i;if(t.material.flatShading)switch(t.material.side){case Q:i=this.materialsFlatShadedDoubleSide;break;case se:i=this.materialsFlatShadedBackSide;break;default:i=this.materialsFlatShaded;break}else switch(t.material.side){case Q:i=this.materialsDoubleSide;break;case se:i=this.materialsBackSide;break;default:i=this.materials;break}this.originalMaterials.set(t,t.material),t.isSkinnedMesh?t.material=i[2]:t.isInstancedMesh?t.material=i[1]:t.material=i[0],++this.meshCount}}}cloneMaterial(e){if(!(e instanceof N))return e.clone();const t=e.uniforms,i=new Map;for(const n in t){const a=t[n].value;a.isRenderTargetTexture&&(t[n].value=null,i.set(n,a))}const s=e.clone();for(const n of i)t[n[0]].value=n[1],s.uniforms[n[0]].value=n[1];return s}setMaterial(e){if(this.disposeMaterials(),this.material=e,e!==null){const t=this.materials=[this.cloneMaterial(e),this.cloneMaterial(e),this.cloneMaterial(e)];for(const i of t)i.uniforms=Object.assign({},e.uniforms),i.side=$e;t[2].skinning=!0,this.materialsBackSide=t.map(i=>{const s=this.cloneMaterial(i);return s.uniforms=Object.assign({},e.uniforms),s.side=se,s}),this.materialsDoubleSide=t.map(i=>{const s=this.cloneMaterial(i);return s.uniforms=Object.assign({},e.uniforms),s.side=Q,s}),this.materialsFlatShaded=t.map(i=>{const s=this.cloneMaterial(i);return s.uniforms=Object.assign({},e.uniforms),s.flatShading=!0,s}),this.materialsFlatShadedBackSide=t.map(i=>{const s=this.cloneMaterial(i);return s.uniforms=Object.assign({},e.uniforms),s.flatShading=!0,s.side=se,s}),this.materialsFlatShadedDoubleSide=t.map(i=>{const s=this.cloneMaterial(i);return s.uniforms=Object.assign({},e.uniforms),s.flatShading=!0,s.side=Q,s})}}render(e,t,i){const s=e.shadowMap.enabled;if(e.shadowMap.enabled=!1,ce){const n=this.originalMaterials;this.meshCount=0,t.traverse(this.replaceMaterial),e.render(t,i);for(const a of n)a[0].material=a[1];this.meshCount!==n.size&&n.clear()}else{const n=t.overrideMaterial;t.overrideMaterial=this.material,e.render(t,i),t.overrideMaterial=n}e.shadowMap.enabled=s}disposeMaterials(){if(this.material!==null){const e=this.materials.concat(this.materialsBackSide).concat(this.materialsDoubleSide).concat(this.materialsFlatShaded).concat(this.materialsFlatShadedBackSide).concat(this.materialsFlatShadedDoubleSide);for(const t of e)t.dispose()}}dispose(){this.originalMaterials.clear(),this.disposeMaterials()}static get workaroundEnabled(){return ce}static set workaroundEnabled(e){ce=e}},W=-1,H=class extends fe{constructor(e,t=W,i=W,s=1){super(),this.resizable=e,this.baseSize=new w(1,1),this.preferredSize=new w(t,i),this.target=this.preferredSize,this.s=s,this.effectiveSize=new w,this.addEventListener("change",()=>this.updateEffectiveSize()),this.updateEffectiveSize()}updateEffectiveSize(){const e=this.baseSize,t=this.preferredSize,i=this.effectiveSize,s=this.scale;t.width!==W?i.width=t.width:t.height!==W?i.width=Math.round(t.height*(e.width/Math.max(e.height,1))):i.width=Math.round(e.width*s),t.height!==W?i.height=t.height:t.width!==W?i.height=Math.round(t.width/Math.max(e.width/Math.max(e.height,1),1)):i.height=Math.round(e.height*s)}get width(){return this.effectiveSize.width}set width(e){this.preferredWidth=e}get height(){return this.effectiveSize.height}set height(e){this.preferredHeight=e}getWidth(){return this.width}getHeight(){return this.height}get scale(){return this.s}set scale(e){this.s!==e&&(this.s=e,this.preferredSize.setScalar(W),this.dispatchEvent({type:"change"}),this.resizable.setSize(this.baseSize.width,this.baseSize.height))}getScale(){return this.scale}setScale(e){this.scale=e}get baseWidth(){return this.baseSize.width}set baseWidth(e){this.baseSize.width!==e&&(this.baseSize.width=e,this.dispatchEvent({type:"change"}),this.resizable.setSize(this.baseSize.width,this.baseSize.height))}getBaseWidth(){return this.baseWidth}setBaseWidth(e){this.baseWidth=e}get baseHeight(){return this.baseSize.height}set baseHeight(e){this.baseSize.height!==e&&(this.baseSize.height=e,this.dispatchEvent({type:"change"}),this.resizable.setSize(this.baseSize.width,this.baseSize.height))}getBaseHeight(){return this.baseHeight}setBaseHeight(e){this.baseHeight=e}setBaseSize(e,t){(this.baseSize.width!==e||this.baseSize.height!==t)&&(this.baseSize.set(e,t),this.dispatchEvent({type:"change"}),this.resizable.setSize(this.baseSize.width,this.baseSize.height))}get preferredWidth(){return this.preferredSize.width}set preferredWidth(e){this.preferredSize.width!==e&&(this.preferredSize.width=e,this.dispatchEvent({type:"change"}),this.resizable.setSize(this.baseSize.width,this.baseSize.height))}getPreferredWidth(){return this.preferredWidth}setPreferredWidth(e){this.preferredWidth=e}get preferredHeight(){return this.preferredSize.height}set preferredHeight(e){this.preferredSize.height!==e&&(this.preferredSize.height=e,this.dispatchEvent({type:"change"}),this.resizable.setSize(this.baseSize.width,this.baseSize.height))}getPreferredHeight(){return this.preferredHeight}setPreferredHeight(e){this.preferredHeight=e}setPreferredSize(e,t){(this.preferredSize.width!==e||this.preferredSize.height!==t)&&(this.preferredSize.set(e,t),this.dispatchEvent({type:"change"}),this.resizable.setSize(this.baseSize.width,this.baseSize.height))}copy(e){this.s=e.scale,this.baseSize.set(e.baseWidth,e.baseHeight),this.preferredSize.set(e.preferredWidth,e.preferredHeight),this.dispatchEvent({type:"change"}),this.resizable.setSize(this.baseSize.width,this.baseSize.height)}static get AUTO_SIZE(){return W}},m={ADD:0,ALPHA:1,AVERAGE:2,COLOR:3,COLOR_BURN:4,COLOR_DODGE:5,DARKEN:6,DIFFERENCE:7,DIVIDE:8,DST:9,EXCLUSION:10,HARD_LIGHT:11,HARD_MIX:12,HUE:13,INVERT:14,INVERT_RGB:15,LIGHTEN:16,LINEAR_BURN:17,LINEAR_DODGE:18,LINEAR_LIGHT:19,LUMINOSITY:20,MULTIPLY:21,NEGATION:22,NORMAL:23,OVERLAY:24,PIN_LIGHT:25,REFLECT:26,SATURATION:27,SCREEN:28,SOFT_LIGHT:29,SRC:30,SUBTRACT:31,VIVID_LIGHT:32},St="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4(x.rgb+y.rgb,y.a),opacity);}",yt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,y,y.a*opacity);}",Tt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4((x.rgb+y.rgb)*0.5,y.a),opacity);}",bt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){vec3 xHSL=RGBToHSL(x.rgb);vec3 yHSL=RGBToHSL(y.rgb);vec3 z=HSLToRGB(vec3(yHSL.xy,xHSL.z));return mix(x,vec4(z,y.a),opacity);}",Mt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){vec3 a=x.rgb,b=y.rgb;vec3 z=mix(step(0.0,b)*(1.0-min(vec3(1.0),(1.0-a)/b)),vec3(1.0),step(1.0,a));return mix(x,vec4(z,y.a),opacity);}",wt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){vec3 a=x.rgb,b=y.rgb;vec3 z=step(0.0,a)*mix(min(vec3(1.0),a/max(1.0-b,1e-9)),vec3(1.0),step(1.0,b));return mix(x,vec4(z,y.a),opacity);}",Et="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4(min(x.rgb,y.rgb),y.a),opacity);}",Pt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4(abs(x.rgb-y.rgb),y.a),opacity);}",Rt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4(x.rgb/max(y.rgb,1e-12),y.a),opacity);}",Ut="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4((x.rgb+y.rgb-2.0*x.rgb*y.rgb),y.a),opacity);}",At="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){vec3 a=min(x.rgb,1.0);vec3 b=min(y.rgb,1.0);vec3 z=mix(2.0*a*b,1.0-2.0*(1.0-a)*(1.0-b),step(0.5,b));return mix(x,vec4(z,y.a),opacity);}",_t="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4(step(1.0,x.rgb+y.rgb),y.a),opacity);}",Bt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){vec3 xHSL=RGBToHSL(x.rgb);vec3 yHSL=RGBToHSL(y.rgb);vec3 z=HSLToRGB(vec3(yHSL.x,xHSL.yz));return mix(x,vec4(z,y.a),opacity);}",zt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4(1.0-y.rgb,y.a),opacity);}",Ct="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4(y.rgb*(1.0-x.rgb),y.a),opacity);}",Dt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4(max(x.rgb,y.rgb),y.a),opacity);}",It="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4(clamp(y.rgb+x.rgb-1.0,0.0,1.0),y.a),opacity);}",Ft="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4(min(x.rgb+y.rgb,1.0),y.a),opacity);}",Lt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4(clamp(2.0*y.rgb+x.rgb-1.0,0.0,1.0),y.a),opacity);}",Ot="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){vec3 xHSL=RGBToHSL(x.rgb);vec3 yHSL=RGBToHSL(y.rgb);vec3 z=HSLToRGB(vec3(xHSL.xy,yHSL.z));return mix(x,vec4(z,y.a),opacity);}",kt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4(x.rgb*y.rgb,y.a),opacity);}",Ht="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4(1.0-abs(1.0-x.rgb-y.rgb),y.a),opacity);}",Nt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,y,opacity);}",Gt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){vec3 z=mix(2.0*y.rgb*x.rgb,1.0-2.0*(1.0-y.rgb)*(1.0-x.rgb),step(0.5,x.rgb));return mix(x,vec4(z,y.a),opacity);}",Wt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){vec3 y2=2.0*y.rgb;vec3 z=mix(mix(y2,x.rgb,step(0.5*x.rgb,y.rgb)),max(y2-1.0,vec3(0.0)),step(x.rgb,y2-1.0));return mix(x,vec4(z,y.a),opacity);}",Vt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){vec3 z=mix(min(x.rgb*x.rgb/max(1.0-y.rgb,1e-12),1.0),y.rgb,step(1.0,y.rgb));return mix(x,vec4(z,y.a),opacity);}",qt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){vec3 xHSL=RGBToHSL(x.rgb);vec3 yHSL=RGBToHSL(y.rgb);vec3 z=HSLToRGB(vec3(xHSL.x,yHSL.y,xHSL.z));return mix(x,vec4(z,y.a),opacity);}",Xt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4(x.rgb+y.rgb-min(x.rgb*y.rgb,1.0),y.a),opacity);}",Yt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){vec3 a=x.rgb;vec3 b=y.rgb;vec3 y2=2.0*b;vec3 w=step(0.5,b);vec3 c=a-(1.0-y2)*a*(1.0-a);vec3 d=mix(a+(y2-1.0)*(sqrt(a)-a),a+(y2-1.0)*a*((16.0*a-12.0)*a+3.0),w*(1.0-step(0.25,a)));vec3 z=mix(c,d,w);return mix(x,vec4(z,y.a),opacity);}",jt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return y;}",$t="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){return mix(x,vec4(max(x.rgb+y.rgb-1.0,0.0),y.a),opacity);}",Kt="vec4 blend(const in vec4 x,const in vec4 y,const in float opacity){vec3 z=mix(max(1.0-min((1.0-x.rgb)/(2.0*y.rgb),1.0),0.0),min(x.rgb/(2.0*(1.0-y.rgb)),1.0),step(0.5,y.rgb));return mix(x,vec4(z,y.a),opacity);}",Zt=new Map([[m.ADD,St],[m.ALPHA,yt],[m.AVERAGE,Tt],[m.COLOR,bt],[m.COLOR_BURN,Mt],[m.COLOR_DODGE,wt],[m.DARKEN,Et],[m.DIFFERENCE,Pt],[m.DIVIDE,Rt],[m.DST,null],[m.EXCLUSION,Ut],[m.HARD_LIGHT,At],[m.HARD_MIX,_t],[m.HUE,Bt],[m.INVERT,zt],[m.INVERT_RGB,Ct],[m.LIGHTEN,Dt],[m.LINEAR_BURN,It],[m.LINEAR_DODGE,Ft],[m.LINEAR_LIGHT,Lt],[m.LUMINOSITY,Ot],[m.MULTIPLY,kt],[m.NEGATION,Ht],[m.NORMAL,Nt],[m.OVERLAY,Gt],[m.PIN_LIGHT,Wt],[m.REFLECT,Vt],[m.SATURATION,qt],[m.SCREEN,Xt],[m.SOFT_LIGHT,Yt],[m.SRC,jt],[m.SUBTRACT,$t],[m.VIVID_LIGHT,Kt]]),Qt=class extends fe{constructor(e,t=1){super(),this._blendFunction=e,this.opacity=new b(t)}getOpacity(){return this.opacity.value}setOpacity(e){this.opacity.value=e}get blendFunction(){return this._blendFunction}set blendFunction(e){this._blendFunction=e,this.dispatchEvent({type:"change"})}getBlendFunction(){return this.blendFunction}setBlendFunction(e){this.blendFunction=e}getShaderCode(){return Zt.get(this.blendFunction)}},Jt=class extends fe{constructor(e,t,{attributes:i=q.NONE,blendFunction:s=m.NORMAL,defines:n=new Map,uniforms:a=new Map,extensions:o=null,vertexShader:h=null}={}){super(),this.name=e,this.renderer=null,this.attributes=i,this.fragmentShader=t,this.vertexShader=h,this.defines=n,this.uniforms=a,this.extensions=o,this.blendMode=new Qt(s),this.blendMode.addEventListener("change",p=>this.setChanged()),this._inputColorSpace=Ue,this._outputColorSpace=Ae}get inputColorSpace(){return this._inputColorSpace}set inputColorSpace(e){this._inputColorSpace=e,this.setChanged()}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e,this.setChanged()}set mainScene(e){}set mainCamera(e){}getName(){return this.name}setRenderer(e){this.renderer=e}getDefines(){return this.defines}getUniforms(){return this.uniforms}getExtensions(){return this.extensions}getBlendMode(){return this.blendMode}getAttributes(){return this.attributes}setAttributes(e){this.attributes=e,this.setChanged()}getFragmentShader(){return this.fragmentShader}setFragmentShader(e){this.fragmentShader=e,this.setChanged()}getVertexShader(){return this.vertexShader}setVertexShader(e){this.vertexShader=e,this.setChanged()}setChanged(){this.dispatchEvent({type:"change"})}setDepthTexture(e,t=oe){}update(e,t,i){}setSize(e,t){}initialize(e,t,i){}dispose(){for(const e of Object.keys(this)){const t=this[e];(t instanceof V||t instanceof _e||t instanceof Be||t instanceof O)&&this[e].dispose()}}},pe={MEDIUM:2,LARGE:3},ei=`#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;
#else
uniform lowp sampler2D inputBuffer;
#endif
varying vec2 vUv0;varying vec2 vUv1;varying vec2 vUv2;varying vec2 vUv3;void main(){vec4 sum=texture2D(inputBuffer,vUv0);sum+=texture2D(inputBuffer,vUv1);sum+=texture2D(inputBuffer,vUv2);sum+=texture2D(inputBuffer,vUv3);gl_FragColor=sum*0.25;
#include <colorspace_fragment>
}`,ti="uniform vec4 texelSize;uniform float kernel;uniform float scale;varying vec2 vUv0;varying vec2 vUv1;varying vec2 vUv2;varying vec2 vUv3;void main(){vec2 uv=position.xy*0.5+0.5;vec2 dUv=(texelSize.xy*vec2(kernel)+texelSize.zw)*scale;vUv0=vec2(uv.x-dUv.x,uv.y+dUv.y);vUv1=vec2(uv.x+dUv.x,uv.y+dUv.y);vUv2=vec2(uv.x+dUv.x,uv.y-dUv.y);vUv3=vec2(uv.x-dUv.x,uv.y-dUv.y);gl_Position=vec4(position.xy,1.0,1.0);}",ii=[new Float32Array([0,0]),new Float32Array([0,1,1]),new Float32Array([0,1,1,2]),new Float32Array([0,1,2,2,3]),new Float32Array([0,1,2,3,4,4,5]),new Float32Array([0,1,2,3,4,5,7,8,9,10])],si=class extends N{constructor(e=new ae){super({name:"KawaseBlurMaterial",uniforms:{inputBuffer:new b(null),texelSize:new b(new ae),scale:new b(1),kernel:new b(0)},blending:J,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:ei,vertexShader:ti}),this.setTexelSize(e.x,e.y),this.kernelSize=pe.MEDIUM}set inputBuffer(e){this.uniforms.inputBuffer.value=e}setInputBuffer(e){this.inputBuffer=e}get kernelSequence(){return ii[this.kernelSize]}get scale(){return this.uniforms.scale.value}set scale(e){this.uniforms.scale.value=e}getScale(){return this.uniforms.scale.value}setScale(e){this.uniforms.scale.value=e}getKernel(){return null}get kernel(){return this.uniforms.kernel.value}set kernel(e){this.uniforms.kernel.value=e}setKernel(e){this.kernel=e}setTexelSize(e,t){this.uniforms.texelSize.value.set(e,t,e*.5,t*.5)}setSize(e,t){const i=1/e,s=1/t;this.uniforms.texelSize.value.set(i,s,i*.5,s*.5)}},ri=class extends O{constructor({kernelSize:e=pe.MEDIUM,resolutionScale:t=.5,width:i=H.AUTO_SIZE,height:s=H.AUTO_SIZE,resolutionX:n=i,resolutionY:a=s}={}){super("KawaseBlurPass"),this.renderTargetA=new V(1,1,{depthBuffer:!1}),this.renderTargetA.texture.name="Blur.Target.A",this.renderTargetB=this.renderTargetA.clone(),this.renderTargetB.texture.name="Blur.Target.B";const o=this.resolution=new H(this,n,a,t);o.addEventListener("change",h=>this.setSize(o.baseWidth,o.baseHeight)),this._blurMaterial=new si,this._blurMaterial.kernelSize=e,this.copyMaterial=new Ce}getResolution(){return this.resolution}get blurMaterial(){return this._blurMaterial}set blurMaterial(e){this._blurMaterial=e}get dithering(){return this.copyMaterial.dithering}set dithering(e){this.copyMaterial.dithering=e}get kernelSize(){return this.blurMaterial.kernelSize}set kernelSize(e){this.blurMaterial.kernelSize=e}get width(){return this.resolution.width}set width(e){this.resolution.preferredWidth=e}get height(){return this.resolution.height}set height(e){this.resolution.preferredHeight=e}get scale(){return this.blurMaterial.scale}set scale(e){this.blurMaterial.scale=e}getScale(){return this.blurMaterial.scale}setScale(e){this.blurMaterial.scale=e}getKernelSize(){return this.kernelSize}setKernelSize(e){this.kernelSize=e}getResolutionScale(){return this.resolution.scale}setResolutionScale(e){this.resolution.scale=e}render(e,t,i,s,n){const a=this.scene,o=this.camera,h=this.renderTargetA,p=this.renderTargetB,v=this.blurMaterial,R=v.kernelSequence;let T=t;this.fullscreenMaterial=v;for(let U=0,E=R.length;U<E;++U){const L=U&1?p:h;v.kernel=R[U],v.inputBuffer=T.texture,e.setRenderTarget(L),e.render(a,o),T=L}this.fullscreenMaterial=this.copyMaterial,this.copyMaterial.inputBuffer=T.texture,e.setRenderTarget(this.renderToScreen?null:i),e.render(a,o)}setSize(e,t){const i=this.resolution;i.setBaseSize(e,t);const s=i.width,n=i.height;this.renderTargetA.setSize(s,n),this.renderTargetB.setSize(s,n),this.blurMaterial.setSize(e,t)}initialize(e,t,i){i!==void 0&&(this.renderTargetA.texture.type=i,this.renderTargetB.texture.type=i,i!==X?(this.blurMaterial.defines.FRAMEBUFFER_PRECISION_HIGH="1",this.copyMaterial.defines.FRAMEBUFFER_PRECISION_HIGH="1"):e!==null&&e.outputColorSpace===C&&(this.renderTargetA.texture.colorSpace=C,this.renderTargetB.texture.colorSpace=C))}static get AUTO_SIZE(){return H.AUTO_SIZE}},ni=`#include <common>
#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;
#else
uniform lowp sampler2D inputBuffer;
#endif
#ifdef RANGE
uniform vec2 range;
#elif defined(THRESHOLD)
uniform float threshold;uniform float smoothing;
#endif
varying vec2 vUv;void main(){vec4 texel=texture2D(inputBuffer,vUv);float l=luminance(texel.rgb);float mask=1.0;
#ifdef RANGE
float low=step(range.x,l);float high=step(l,range.y);mask=low*high;
#elif defined(THRESHOLD)
mask=smoothstep(threshold,threshold+smoothing,l);
#endif
#ifdef COLOR
gl_FragColor=texel*mask;
#else
gl_FragColor=vec4(l*mask);
#endif
}`,ai=class extends N{constructor(e=!1,t=null){super({name:"LuminanceMaterial",defines:{THREE_REVISION:Pe.replace(/\D+/g,"")},uniforms:{inputBuffer:new b(null),threshold:new b(0),smoothing:new b(1),range:new b(null)},blending:J,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:ni,vertexShader:ze}),this.colorOutput=e,this.luminanceRange=t}set inputBuffer(e){this.uniforms.inputBuffer.value=e}setInputBuffer(e){this.uniforms.inputBuffer.value=e}get threshold(){return this.uniforms.threshold.value}set threshold(e){this.smoothing>0||e>0?this.defines.THRESHOLD="1":delete this.defines.THRESHOLD,this.uniforms.threshold.value=e}getThreshold(){return this.threshold}setThreshold(e){this.threshold=e}get smoothing(){return this.uniforms.smoothing.value}set smoothing(e){this.threshold>0||e>0?this.defines.THRESHOLD="1":delete this.defines.THRESHOLD,this.uniforms.smoothing.value=e}getSmoothingFactor(){return this.smoothing}setSmoothingFactor(e){this.smoothing=e}get useThreshold(){return this.threshold>0||this.smoothing>0}set useThreshold(e){}get colorOutput(){return this.defines.COLOR!==void 0}set colorOutput(e){e?this.defines.COLOR="1":delete this.defines.COLOR,this.needsUpdate=!0}isColorOutputEnabled(e){return this.colorOutput}setColorOutputEnabled(e){this.colorOutput=e}get useRange(){return this.luminanceRange!==null}set useRange(e){this.luminanceRange=null}get luminanceRange(){return this.uniforms.range.value}set luminanceRange(e){e!==null?this.defines.RANGE="1":delete this.defines.RANGE,this.uniforms.range.value=e,this.needsUpdate=!0}getLuminanceRange(){return this.luminanceRange}setLuminanceRange(e){this.luminanceRange=e}},oi=class extends O{constructor({renderTarget:e,luminanceRange:t,colorOutput:i,resolutionScale:s=1,width:n=H.AUTO_SIZE,height:a=H.AUTO_SIZE,resolutionX:o=n,resolutionY:h=a}={}){super("LuminancePass"),this.fullscreenMaterial=new ai(i,t),this.needsSwap=!1,this.renderTarget=e,this.renderTarget===void 0&&(this.renderTarget=new V(1,1,{depthBuffer:!1}),this.renderTarget.texture.name="LuminancePass.Target");const p=this.resolution=new H(this,o,h,s);p.addEventListener("change",v=>this.setSize(p.baseWidth,p.baseHeight))}get texture(){return this.renderTarget.texture}getTexture(){return this.renderTarget.texture}getResolution(){return this.resolution}render(e,t,i,s,n){const a=this.fullscreenMaterial;a.inputBuffer=t.texture,e.setRenderTarget(this.renderToScreen?null:this.renderTarget),e.render(this.scene,this.camera)}setSize(e,t){const i=this.resolution;i.setBaseSize(e,t),this.renderTarget.setSize(i.width,i.height)}initialize(e,t,i){i!==void 0&&i!==X&&(this.renderTarget.texture.type=i,this.fullscreenMaterial.defines.FRAMEBUFFER_PRECISION_HIGH="1")}},li=`#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;
#else
uniform lowp sampler2D inputBuffer;
#endif
#define WEIGHT_INNER 0.125
#define WEIGHT_OUTER 0.0555555
varying vec2 vUv;varying vec2 vUv00;varying vec2 vUv01;varying vec2 vUv02;varying vec2 vUv03;varying vec2 vUv04;varying vec2 vUv05;varying vec2 vUv06;varying vec2 vUv07;varying vec2 vUv08;varying vec2 vUv09;varying vec2 vUv10;varying vec2 vUv11;float clampToBorder(const in vec2 uv){return float(uv.s>=0.0&&uv.s<=1.0&&uv.t>=0.0&&uv.t<=1.0);}void main(){vec4 c=vec4(0.0);vec4 w=WEIGHT_INNER*vec4(clampToBorder(vUv00),clampToBorder(vUv01),clampToBorder(vUv02),clampToBorder(vUv03));c+=w.x*texture2D(inputBuffer,vUv00);c+=w.y*texture2D(inputBuffer,vUv01);c+=w.z*texture2D(inputBuffer,vUv02);c+=w.w*texture2D(inputBuffer,vUv03);w=WEIGHT_OUTER*vec4(clampToBorder(vUv04),clampToBorder(vUv05),clampToBorder(vUv06),clampToBorder(vUv07));c+=w.x*texture2D(inputBuffer,vUv04);c+=w.y*texture2D(inputBuffer,vUv05);c+=w.z*texture2D(inputBuffer,vUv06);c+=w.w*texture2D(inputBuffer,vUv07);w=WEIGHT_OUTER*vec4(clampToBorder(vUv08),clampToBorder(vUv09),clampToBorder(vUv10),clampToBorder(vUv11));c+=w.x*texture2D(inputBuffer,vUv08);c+=w.y*texture2D(inputBuffer,vUv09);c+=w.z*texture2D(inputBuffer,vUv10);c+=w.w*texture2D(inputBuffer,vUv11);c+=WEIGHT_OUTER*texture2D(inputBuffer,vUv);gl_FragColor=c;
#include <colorspace_fragment>
}`,ui="uniform vec2 texelSize;varying vec2 vUv;varying vec2 vUv00;varying vec2 vUv01;varying vec2 vUv02;varying vec2 vUv03;varying vec2 vUv04;varying vec2 vUv05;varying vec2 vUv06;varying vec2 vUv07;varying vec2 vUv08;varying vec2 vUv09;varying vec2 vUv10;varying vec2 vUv11;void main(){vUv=position.xy*0.5+0.5;vUv00=vUv+texelSize*vec2(-1.0,1.0);vUv01=vUv+texelSize*vec2(1.0,1.0);vUv02=vUv+texelSize*vec2(-1.0,-1.0);vUv03=vUv+texelSize*vec2(1.0,-1.0);vUv04=vUv+texelSize*vec2(-2.0,2.0);vUv05=vUv+texelSize*vec2(0.0,2.0);vUv06=vUv+texelSize*vec2(2.0,2.0);vUv07=vUv+texelSize*vec2(-2.0,0.0);vUv08=vUv+texelSize*vec2(2.0,0.0);vUv09=vUv+texelSize*vec2(-2.0,-2.0);vUv10=vUv+texelSize*vec2(0.0,-2.0);vUv11=vUv+texelSize*vec2(2.0,-2.0);gl_Position=vec4(position.xy,1.0,1.0);}",ci=class extends N{constructor(){super({name:"DownsamplingMaterial",uniforms:{inputBuffer:new b(null),texelSize:new b(new w)},blending:J,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:li,vertexShader:ui})}set inputBuffer(e){this.uniforms.inputBuffer.value=e}setSize(e,t){this.uniforms.texelSize.value.set(1/e,1/t)}},hi=`#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;uniform mediump sampler2D supportBuffer;
#else
uniform lowp sampler2D inputBuffer;uniform lowp sampler2D supportBuffer;
#endif
uniform float radius;varying vec2 vUv;varying vec2 vUv0;varying vec2 vUv1;varying vec2 vUv2;varying vec2 vUv3;varying vec2 vUv4;varying vec2 vUv5;varying vec2 vUv6;varying vec2 vUv7;void main(){vec4 c=vec4(0.0);c+=texture2D(inputBuffer,vUv0)*0.0625;c+=texture2D(inputBuffer,vUv1)*0.125;c+=texture2D(inputBuffer,vUv2)*0.0625;c+=texture2D(inputBuffer,vUv3)*0.125;c+=texture2D(inputBuffer,vUv)*0.25;c+=texture2D(inputBuffer,vUv4)*0.125;c+=texture2D(inputBuffer,vUv5)*0.0625;c+=texture2D(inputBuffer,vUv6)*0.125;c+=texture2D(inputBuffer,vUv7)*0.0625;vec4 baseColor=texture2D(supportBuffer,vUv);gl_FragColor=mix(baseColor,c,radius);
#include <colorspace_fragment>
}`,di="uniform vec2 texelSize;varying vec2 vUv;varying vec2 vUv0;varying vec2 vUv1;varying vec2 vUv2;varying vec2 vUv3;varying vec2 vUv4;varying vec2 vUv5;varying vec2 vUv6;varying vec2 vUv7;void main(){vUv=position.xy*0.5+0.5;vUv0=vUv+texelSize*vec2(-1.0,1.0);vUv1=vUv+texelSize*vec2(0.0,1.0);vUv2=vUv+texelSize*vec2(1.0,1.0);vUv3=vUv+texelSize*vec2(-1.0,0.0);vUv4=vUv+texelSize*vec2(1.0,0.0);vUv5=vUv+texelSize*vec2(-1.0,-1.0);vUv6=vUv+texelSize*vec2(0.0,-1.0);vUv7=vUv+texelSize*vec2(1.0,-1.0);gl_Position=vec4(position.xy,1.0,1.0);}",fi=class extends N{constructor(){super({name:"UpsamplingMaterial",uniforms:{inputBuffer:new b(null),supportBuffer:new b(null),texelSize:new b(new w),radius:new b(.85)},blending:J,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:hi,vertexShader:di})}set inputBuffer(e){this.uniforms.inputBuffer.value=e}set supportBuffer(e){this.uniforms.supportBuffer.value=e}get radius(){return this.uniforms.radius.value}set radius(e){this.uniforms.radius.value=e}setSize(e,t){this.uniforms.texelSize.value.set(1/e,1/t)}},pi=class extends O{constructor(){super("MipmapBlurPass"),this.needsSwap=!1,this.renderTarget=new V(1,1,{depthBuffer:!1}),this.renderTarget.texture.name="Upsampling.Mipmap0",this.downsamplingMipmaps=[],this.upsamplingMipmaps=[],this.downsamplingMaterial=new ci,this.upsamplingMaterial=new fi,this.resolution=new w}get texture(){return this.renderTarget.texture}get levels(){return this.downsamplingMipmaps.length}set levels(e){if(this.levels!==e){const t=this.renderTarget;this.dispose(),this.downsamplingMipmaps=[],this.upsamplingMipmaps=[];for(let i=0;i<e;++i){const s=t.clone();s.texture.name="Downsampling.Mipmap"+i,this.downsamplingMipmaps.push(s)}this.upsamplingMipmaps.push(t);for(let i=1,s=e-1;i<s;++i){const n=t.clone();n.texture.name="Upsampling.Mipmap"+i,this.upsamplingMipmaps.push(n)}this.setSize(this.resolution.x,this.resolution.y)}}get radius(){return this.upsamplingMaterial.radius}set radius(e){this.upsamplingMaterial.radius=e}render(e,t,i,s,n){const{scene:a,camera:o}=this,{downsamplingMaterial:h,upsamplingMaterial:p}=this,{downsamplingMipmaps:v,upsamplingMipmaps:R}=this;let T=t;this.fullscreenMaterial=h;for(let U=0,E=v.length;U<E;++U){const L=v[U];h.setSize(T.width,T.height),h.inputBuffer=T.texture,e.setRenderTarget(L),e.render(a,o),T=L}this.fullscreenMaterial=p;for(let U=R.length-1;U>=0;--U){const E=R[U];p.setSize(T.width,T.height),p.inputBuffer=T.texture,p.supportBuffer=v[U].texture,e.setRenderTarget(E),e.render(a,o),T=E}}setSize(e,t){const i=this.resolution;i.set(e,t);let s=i.width,n=i.height;for(let a=0,o=this.downsamplingMipmaps.length;a<o;++a)s=Math.round(s*.5),n=Math.round(n*.5),this.downsamplingMipmaps[a].setSize(s,n),a<this.upsamplingMipmaps.length&&this.upsamplingMipmaps[a].setSize(s,n)}initialize(e,t,i){if(i!==void 0){const s=this.downsamplingMipmaps.concat(this.upsamplingMipmaps);for(const n of s)n.texture.type=i;if(i!==X)this.downsamplingMaterial.defines.FRAMEBUFFER_PRECISION_HIGH="1",this.upsamplingMaterial.defines.FRAMEBUFFER_PRECISION_HIGH="1";else if(e!==null&&e.outputColorSpace===C)for(const n of s)n.texture.colorSpace=C}}dispose(){super.dispose();for(const e of this.downsamplingMipmaps.concat(this.upsamplingMipmaps))e.dispose()}},vi=`#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D map;
#else
uniform lowp sampler2D map;
#endif
uniform float intensity;void mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor){vec4 texel=texture2D(map,uv);outputColor=vec4(texel.rgb*intensity,max(inputColor.a,texel.a));}`,mi=class extends Jt{constructor({blendFunction:e=m.SCREEN,luminanceThreshold:t=1,luminanceSmoothing:i=.03,mipmapBlur:s=!0,intensity:n=1,radius:a=.85,levels:o=8,kernelSize:h=pe.LARGE,resolutionScale:p=.5,width:v=H.AUTO_SIZE,height:R=H.AUTO_SIZE,resolutionX:T=v,resolutionY:U=R}={}){super("BloomEffect",vi,{blendFunction:e,uniforms:new Map([["map",new b(null)],["intensity",new b(n)]])}),this.renderTarget=new V(1,1,{depthBuffer:!1}),this.renderTarget.texture.name="Bloom.Target",this.blurPass=new ri({kernelSize:h}),this.luminancePass=new oi({colorOutput:!0}),this.luminanceMaterial.threshold=t,this.luminanceMaterial.smoothing=i,this.mipmapBlurPass=new pi,this.mipmapBlurPass.enabled=s,this.mipmapBlurPass.radius=a,this.mipmapBlurPass.levels=o,this.uniforms.get("map").value=s?this.mipmapBlurPass.texture:this.renderTarget.texture;const E=this.resolution=new H(this,T,U,p);E.addEventListener("change",L=>this.setSize(E.baseWidth,E.baseHeight))}get texture(){return this.mipmapBlurPass.enabled?this.mipmapBlurPass.texture:this.renderTarget.texture}getTexture(){return this.texture}getResolution(){return this.resolution}getBlurPass(){return this.blurPass}getLuminancePass(){return this.luminancePass}get luminanceMaterial(){return this.luminancePass.fullscreenMaterial}getLuminanceMaterial(){return this.luminancePass.fullscreenMaterial}get width(){return this.resolution.width}set width(e){this.resolution.preferredWidth=e}get height(){return this.resolution.height}set height(e){this.resolution.preferredHeight=e}get dithering(){return this.blurPass.dithering}set dithering(e){this.blurPass.dithering=e}get kernelSize(){return this.blurPass.kernelSize}set kernelSize(e){this.blurPass.kernelSize=e}get distinction(){return console.warn(this.name,"distinction was removed"),1}set distinction(e){console.warn(this.name,"distinction was removed")}get intensity(){return this.uniforms.get("intensity").value}set intensity(e){this.uniforms.get("intensity").value=e}getIntensity(){return this.intensity}setIntensity(e){this.intensity=e}getResolutionScale(){return this.resolution.scale}setResolutionScale(e){this.resolution.scale=e}update(e,t,i){const s=this.renderTarget,n=this.luminancePass;n.enabled?(n.render(e,t),this.mipmapBlurPass.enabled?this.mipmapBlurPass.render(e,n.renderTarget):this.blurPass.render(e,n.renderTarget,s)):this.mipmapBlurPass.enabled?this.mipmapBlurPass.render(e,t):this.blurPass.render(e,t,s)}setSize(e,t){const i=this.resolution;i.setBaseSize(e,t),this.renderTarget.setSize(i.width,i.height),this.blurPass.resolution.copy(i),this.luminancePass.setSize(e,t),this.mipmapBlurPass.setSize(e,t)}initialize(e,t,i){this.blurPass.initialize(e,t,i),this.luminancePass.initialize(e,t,i),this.mipmapBlurPass.initialize(e,t,i),i!==void 0&&(this.renderTarget.texture.type=i,e!==null&&e.outputColorSpace===C&&(this.renderTarget.texture.colorSpace=C))}},gi=class extends O{constructor(e,t,i=null){super("RenderPass",e,t),this.needsSwap=!1,this.clearPass=new De,this.overrideMaterialManager=i===null?null:new we(i),this.ignoreBackground=!1,this.skipShadowMapUpdate=!1,this.selection=null}set mainScene(e){this.scene=e}set mainCamera(e){this.camera=e}get renderToScreen(){return super.renderToScreen}set renderToScreen(e){super.renderToScreen=e,this.clearPass.renderToScreen=e}get overrideMaterial(){const e=this.overrideMaterialManager;return e!==null?e.material:null}set overrideMaterial(e){const t=this.overrideMaterialManager;e!==null?t!==null?t.setMaterial(e):this.overrideMaterialManager=new we(e):t!==null&&(t.dispose(),this.overrideMaterialManager=null)}getOverrideMaterial(){return this.overrideMaterial}setOverrideMaterial(e){this.overrideMaterial=e}get clear(){return this.clearPass.enabled}set clear(e){this.clearPass.enabled=e}getSelection(){return this.selection}setSelection(e){this.selection=e}isBackgroundDisabled(){return this.ignoreBackground}setBackgroundDisabled(e){this.ignoreBackground=e}isShadowMapDisabled(){return this.skipShadowMapUpdate}setShadowMapDisabled(e){this.skipShadowMapUpdate=e}getClearPass(){return this.clearPass}render(e,t,i,s,n){const a=this.scene,o=this.camera,h=this.selection,p=o.layers.mask,v=a.background,R=e.shadowMap.autoUpdate,T=this.renderToScreen?null:t;h!==null&&o.layers.set(h.getLayer()),this.skipShadowMapUpdate&&(e.shadowMap.autoUpdate=!1),(this.ignoreBackground||this.clearPass.overrideClearColor!==null)&&(a.background=null),this.clearPass.enabled&&this.clearPass.render(e,t),e.setRenderTarget(T),this.overrideMaterialManager!==null?this.overrideMaterialManager.render(e,a,o):e.render(a,o),o.layers.mask=p,a.background=v,e.shadowMap.autoUpdate=R}},xi=`#include <common>
#include <packing>
#include <dithering_pars_fragment>
#define packFloatToRGBA(v) packDepthToRGBA(v)
#define unpackRGBAToFloat(v) unpackRGBAToDepth(v)
#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;
#else
uniform lowp sampler2D inputBuffer;
#endif
#if DEPTH_PACKING == 3201
uniform lowp sampler2D depthBuffer;
#elif defined(GL_FRAGMENT_PRECISION_HIGH)
uniform highp sampler2D depthBuffer;
#else
uniform mediump sampler2D depthBuffer;
#endif
uniform vec2 resolution;uniform vec2 texelSize;uniform float cameraNear;uniform float cameraFar;uniform float aspect;uniform float time;varying vec2 vUv;vec4 sRGBToLinear(const in vec4 value){return vec4(mix(pow(value.rgb*0.9478672986+vec3(0.0521327014),vec3(2.4)),value.rgb*0.0773993808,vec3(lessThanEqual(value.rgb,vec3(0.04045)))),value.a);}float readDepth(const in vec2 uv){
#if DEPTH_PACKING == 3201
return unpackRGBAToDepth(texture2D(depthBuffer,uv));
#else
return texture2D(depthBuffer,uv).r;
#endif
}float getViewZ(const in float depth){
#ifdef PERSPECTIVE_CAMERA
return perspectiveDepthToViewZ(depth,cameraNear,cameraFar);
#else
return orthographicDepthToViewZ(depth,cameraNear,cameraFar);
#endif
}vec3 RGBToHCV(const in vec3 RGB){vec4 P=mix(vec4(RGB.bg,-1.0,2.0/3.0),vec4(RGB.gb,0.0,-1.0/3.0),step(RGB.b,RGB.g));vec4 Q=mix(vec4(P.xyw,RGB.r),vec4(RGB.r,P.yzx),step(P.x,RGB.r));float C=Q.x-min(Q.w,Q.y);float H=abs((Q.w-Q.y)/(6.0*C+EPSILON)+Q.z);return vec3(H,C,Q.x);}vec3 RGBToHSL(const in vec3 RGB){vec3 HCV=RGBToHCV(RGB);float L=HCV.z-HCV.y*0.5;float S=HCV.y/(1.0-abs(L*2.0-1.0)+EPSILON);return vec3(HCV.x,S,L);}vec3 HueToRGB(const in float H){float R=abs(H*6.0-3.0)-1.0;float G=2.0-abs(H*6.0-2.0);float B=2.0-abs(H*6.0-4.0);return clamp(vec3(R,G,B),0.0,1.0);}vec3 HSLToRGB(const in vec3 HSL){vec3 RGB=HueToRGB(HSL.x);float C=(1.0-abs(2.0*HSL.z-1.0))*HSL.y;return(RGB-0.5)*C+HSL.z;}FRAGMENT_HEAD void main(){FRAGMENT_MAIN_UV vec4 color0=texture2D(inputBuffer,UV);vec4 color1=vec4(0.0);FRAGMENT_MAIN_IMAGE color0.a=clamp(color0.a,0.0,1.0);gl_FragColor=color0;
#ifdef ENCODE_OUTPUT
#include <colorspace_fragment>
#endif
#include <dithering_fragment>
}`,Si="uniform vec2 resolution;uniform vec2 texelSize;uniform float cameraNear;uniform float cameraFar;uniform float aspect;uniform float time;varying vec2 vUv;VERTEX_HEAD void main(){vUv=position.xy*0.5+0.5;VERTEX_MAIN_SUPPORT gl_Position=vec4(position.xy,1.0,1.0);}",yi=class extends N{constructor(e,t,i,s,n=!1){super({name:"EffectMaterial",defines:{THREE_REVISION:Pe.replace(/\D+/g,""),DEPTH_PACKING:"0",ENCODE_OUTPUT:"1"},uniforms:{inputBuffer:new b(null),depthBuffer:new b(null),resolution:new b(new w),texelSize:new b(new w),cameraNear:new b(.3),cameraFar:new b(1e3),aspect:new b(1),time:new b(0)},blending:J,toneMapped:!1,depthWrite:!1,depthTest:!1,dithering:n}),e&&this.setShaderParts(e),t&&this.setDefines(t),i&&this.setUniforms(i),this.copyCameraSettings(s)}set inputBuffer(e){this.uniforms.inputBuffer.value=e}setInputBuffer(e){this.uniforms.inputBuffer.value=e}get depthBuffer(){return this.uniforms.depthBuffer.value}set depthBuffer(e){this.uniforms.depthBuffer.value=e}get depthPacking(){return Number(this.defines.DEPTH_PACKING)}set depthPacking(e){this.defines.DEPTH_PACKING=e.toFixed(0),this.needsUpdate=!0}setDepthBuffer(e,t=oe){this.depthBuffer=e,this.depthPacking=t}setShaderData(e){this.setShaderParts(e.shaderParts),this.setDefines(e.defines),this.setUniforms(e.uniforms),this.setExtensions(e.extensions)}setShaderParts(e){return this.fragmentShader=xi.replace(x.FRAGMENT_HEAD,e.get(x.FRAGMENT_HEAD)||"").replace(x.FRAGMENT_MAIN_UV,e.get(x.FRAGMENT_MAIN_UV)||"").replace(x.FRAGMENT_MAIN_IMAGE,e.get(x.FRAGMENT_MAIN_IMAGE)||""),this.vertexShader=Si.replace(x.VERTEX_HEAD,e.get(x.VERTEX_HEAD)||"").replace(x.VERTEX_MAIN_SUPPORT,e.get(x.VERTEX_MAIN_SUPPORT)||""),this.needsUpdate=!0,this}setDefines(e){for(const t of e.entries())this.defines[t[0]]=t[1];return this.needsUpdate=!0,this}setUniforms(e){for(const t of e.entries())this.uniforms[t[0]]=t[1];return this}setExtensions(e){this.extensions={};for(const t of e)this.extensions[t]=!0;return this}get encodeOutput(){return this.defines.ENCODE_OUTPUT!==void 0}set encodeOutput(e){this.encodeOutput!==e&&(e?this.defines.ENCODE_OUTPUT="1":delete this.defines.ENCODE_OUTPUT,this.needsUpdate=!0)}isOutputEncodingEnabled(e){return this.encodeOutput}setOutputEncodingEnabled(e){this.encodeOutput=e}get time(){return this.uniforms.time.value}set time(e){this.uniforms.time.value=e}setDeltaTime(e){this.uniforms.time.value+=e}adoptCameraSettings(e){this.copyCameraSettings(e)}copyCameraSettings(e){e&&(this.uniforms.cameraNear.value=e.near,this.uniforms.cameraFar.value=e.far,e instanceof Re?this.defines.PERSPECTIVE_CAMERA="1":delete this.defines.PERSPECTIVE_CAMERA,this.needsUpdate=!0)}setSize(e,t){const i=this.uniforms;i.resolution.value.set(e,t),i.texelSize.value.set(1/e,1/t),i.aspect.value=e/t}static get Section(){return x}};function Ee(e,t,i){for(const s of t){const n="$1"+e+s.charAt(0).toUpperCase()+s.slice(1),a=new RegExp("([^\\.])(\\b"+s+"\\b)","g");for(const o of i.entries())o[1]!==null&&i.set(o[0],o[1].replace(a,n))}}function Ti(e,t,i){let s=t.getFragmentShader(),n=t.getVertexShader();const a=s!==void 0&&/mainImage/.test(s),o=s!==void 0&&/mainUv/.test(s);if(i.attributes|=t.getAttributes(),s===void 0)throw new Error(`Missing fragment shader (${t.name})`);if(o&&i.attributes&q.CONVOLUTION)throw new Error(`Effects that transform UVs are incompatible with convolution effects (${t.name})`);if(!a&&!o)throw new Error(`Could not find mainImage or mainUv function (${t.name})`);{const h=/\w+\s+(\w+)\([\w\s,]*\)\s*{/g,p=i.shaderParts;let v=p.get(x.FRAGMENT_HEAD)||"",R=p.get(x.FRAGMENT_MAIN_UV)||"",T=p.get(x.FRAGMENT_MAIN_IMAGE)||"",U=p.get(x.VERTEX_HEAD)||"",E=p.get(x.VERTEX_MAIN_SUPPORT)||"";const L=new Set,I=new Set;if(o&&(R+=`	${e}MainUv(UV);
`,i.uvTransformation=!0),n!==null&&/mainSupport/.test(n)){const z=/mainSupport *\([\w\s]*?uv\s*?\)/.test(n);E+=`	${e}MainSupport(`,E+=z?`vUv);
`:`);
`;for(const D of n.matchAll(/(?:varying\s+\w+\s+([\S\s]*?);)/g))for(const ee of D[1].split(/\s*,\s*/))i.varyings.add(ee),L.add(ee),I.add(ee);for(const D of n.matchAll(h))I.add(D[1])}for(const z of s.matchAll(h))I.add(z[1]);for(const z of t.defines.keys())I.add(z.replace(/\([\w\s,]*\)/g,""));for(const z of t.uniforms.keys())I.add(z);I.delete("while"),I.delete("for"),I.delete("if"),t.uniforms.forEach((z,D)=>i.uniforms.set(e+D.charAt(0).toUpperCase()+D.slice(1),z)),t.defines.forEach((z,D)=>i.defines.set(e+D.charAt(0).toUpperCase()+D.slice(1),z));const Y=new Map([["fragment",s],["vertex",n]]);Ee(e,I,i.defines),Ee(e,I,Y),s=Y.get("fragment"),n=Y.get("vertex");const j=t.blendMode;if(i.blendModes.set(j.blendFunction,j),a){t.inputColorSpace!==null&&t.inputColorSpace!==i.colorSpace&&(T+=t.inputColorSpace===C?`color0 = sRGBTransferOETF(color0);
	`:`color0 = sRGBToLinear(color0);
	`),t.outputColorSpace!==Ae?i.colorSpace=t.outputColorSpace:t.inputColorSpace!==null&&(i.colorSpace=t.inputColorSpace);const z=/MainImage *\([\w\s,]*?depth[\w\s,]*?\)/;T+=`${e}MainImage(color0, UV, `,i.attributes&q.DEPTH&&z.test(s)&&(T+="depth, ",i.readDepth=!0),T+=`color1);
	`;const D=e+"BlendOpacity";i.uniforms.set(D,j.opacity),T+=`color0 = blend${j.blendFunction}(color0, color1, ${D});

	`,v+=`uniform float ${D};

`}if(v+=s+`
`,n!==null&&(U+=n+`
`),p.set(x.FRAGMENT_HEAD,v),p.set(x.FRAGMENT_MAIN_UV,R),p.set(x.FRAGMENT_MAIN_IMAGE,T),p.set(x.VERTEX_HEAD,U),p.set(x.VERTEX_MAIN_SUPPORT,E),t.extensions!==null)for(const z of t.extensions)i.extensions.add(z)}}var bi=class extends O{constructor(e,...t){super("EffectPass"),this.fullscreenMaterial=new yi(null,null,null,e),this.listener=i=>this.handleEvent(i),this.effects=[],this.setEffects(t),this.skipRendering=!1,this.minTime=1,this.maxTime=Number.POSITIVE_INFINITY,this.timeScale=1}set mainScene(e){for(const t of this.effects)t.mainScene=e}set mainCamera(e){this.fullscreenMaterial.copyCameraSettings(e);for(const t of this.effects)t.mainCamera=e}get encodeOutput(){return this.fullscreenMaterial.encodeOutput}set encodeOutput(e){this.fullscreenMaterial.encodeOutput=e}get dithering(){return this.fullscreenMaterial.dithering}set dithering(e){const t=this.fullscreenMaterial;t.dithering=e,t.needsUpdate=!0}setEffects(e){for(const t of this.effects)t.removeEventListener("change",this.listener);this.effects=e.sort((t,i)=>i.attributes-t.attributes);for(const t of this.effects)t.addEventListener("change",this.listener)}updateMaterial(){const e=new xt;let t=0;for(const o of this.effects)if(o.blendMode.blendFunction===m.DST)e.attributes|=o.getAttributes()&q.DEPTH;else{if(e.attributes&o.getAttributes()&q.CONVOLUTION)throw new Error(`Convolution effects cannot be merged (${o.name})`);Ti("e"+t++,o,e)}let i=e.shaderParts.get(x.FRAGMENT_HEAD),s=e.shaderParts.get(x.FRAGMENT_MAIN_IMAGE),n=e.shaderParts.get(x.FRAGMENT_MAIN_UV);const a=/\bblend\b/g;for(const o of e.blendModes.values())i+=o.getShaderCode().replace(a,`blend${o.blendFunction}`)+`
`;e.attributes&q.DEPTH?(e.readDepth&&(s=`float depth = readDepth(UV);

	`+s),this.needsDepthTexture=this.getDepthTexture()===null):this.needsDepthTexture=!1,e.colorSpace===C&&(s+=`color0 = sRGBToLinear(color0);
	`),e.uvTransformation?(n=`vec2 transformedUv = vUv;
`+n,e.defines.set("UV","transformedUv")):e.defines.set("UV","vUv"),e.shaderParts.set(x.FRAGMENT_HEAD,i),e.shaderParts.set(x.FRAGMENT_MAIN_IMAGE,s),e.shaderParts.set(x.FRAGMENT_MAIN_UV,n);for(const[o,h]of e.shaderParts)h!==null&&e.shaderParts.set(o,h.trim().replace(/^#/,`
#`));this.skipRendering=t===0,this.needsSwap=!this.skipRendering,this.fullscreenMaterial.setShaderData(e)}recompile(){this.updateMaterial()}getDepthTexture(){return this.fullscreenMaterial.depthBuffer}setDepthTexture(e,t=oe){this.fullscreenMaterial.depthBuffer=e,this.fullscreenMaterial.depthPacking=t;for(const i of this.effects)i.setDepthTexture(e,t)}render(e,t,i,s,n){for(const a of this.effects)a.update(e,t,s);if(!this.skipRendering||this.renderToScreen){const a=this.fullscreenMaterial;a.inputBuffer=t.texture,a.time+=s*this.timeScale,e.setRenderTarget(this.renderToScreen?null:i),e.render(this.scene,this.camera)}}setSize(e,t){this.fullscreenMaterial.setSize(e,t);for(const i of this.effects)i.setSize(e,t)}initialize(e,t,i){this.renderer=e;for(const s of this.effects)s.initialize(e,t,i);this.updateMaterial(),i!==void 0&&i!==X&&(this.fullscreenMaterial.defines.FRAMEBUFFER_PRECISION_HIGH="1")}dispose(){super.dispose();for(const e of this.effects)e.removeEventListener("change",this.listener),e.dispose()}handleEvent(e){switch(e.type){case"change":this.recompile();break}}};const Mi=`
  #define PI 3.14159265358979
  uniform vec2 uDistortionX;
  uniform vec2 uDistortionY;
  float nsin(float val){
    return sin(val) * 0.5 + 0.5;
  }
  vec3 getDistortion(float progress){
    progress = clamp(progress, 0., 1.);
    float xAmp = uDistortionX.r;
    float xFreq = uDistortionX.g;
    float yAmp = uDistortionY.r;
    float yFreq = uDistortionY.g;
    return vec3( 
      xAmp * nsin(progress * PI * xFreq - PI / 2.),
      yAmp * nsin(progress * PI * yFreq - PI / 2.),
      0.
    );
  }
`,wi=`
  uniform float uLanes;
  uniform vec3 uBrokenLinesColor;
  uniform vec3 uShoulderLinesColor;
  uniform float uShoulderLinesWidthPercentage;
  uniform float uBrokenLinesWidthPercentage;
  uniform float uBrokenLinesLengthPercentage;
  highp float random(vec2 co) {
    highp float a = 12.9898;
    highp float b = 78.233;
    highp float c = 43758.5453;
    highp float dt = dot(co.xy, vec2(a, b));
    highp float sn = mod(dt, 3.14);
    return fract(sin(sn) * c);
  }
`,Ei=`
  uv.y = mod(uv.y + uTime * 0.05, 1.);
  float laneWidth = 1.0 / uLanes;
  float brokenLineWidth = laneWidth * uBrokenLinesWidthPercentage;
  float laneEmptySpace = 1. - uBrokenLinesLengthPercentage;

  float brokenLines = step(1.0 - brokenLineWidth, fract(uv.x * 2.0)) * step(laneEmptySpace, fract(uv.y * 10.0));
  float sideLines = step(1.0 - brokenLineWidth, fract((uv.x - laneWidth * (uLanes - 1.0)) * 2.0)) + step(brokenLineWidth, uv.x);

  brokenLines = mix(brokenLines, sideLines, uv.x);
`,Pi=it({__name:"Hyperspeed",props:{effectOptions:{default:()=>({})},resolutionScale:{default:1},maxFps:{default:60}},setup(e){const t=e,i=st("hyperspeedContainer");let s=null;const n={onSpeedUp:()=>{},onSlowDown:()=>{},distortion:"turbulentDistortion",length:400,roadWidth:10,islandWidth:2,lanesPerRoad:4,fov:90,fovSpeedUp:150,speedUp:2,carLightsFade:.4,totalSideLightSticks:20,lightPairsPerRoadWay:40,shoulderLinesWidthPercentage:.05,brokenLinesWidthPercentage:.1,brokenLinesLengthPercentage:.5,lightStickWidth:[.12,.5],lightStickHeight:[1.3,1.7],movingAwaySpeed:[60,80],movingCloserSpeed:[-120,-160],carLightsLength:[400*.03,400*.2],carLightsRadius:[.05,.14],carWidthPercentage:[.3,.5],carShiftX:[-.8,.8],carFloorSeparation:[0,5],colors:{roadColor:526344,islandColor:657930,background:0,shoulderLines:16777215,brokenLines:16777215,leftCars:[14177983,6770850,12732332],rightCars:[242627,941733,3294549],sticks:242627}};function a(f){return Math.sin(f)*.5+.5}const o={uFreq:{value:new _(3,6,10)},uAmp:{value:new _(30,30,20)}},h={uFreq:{value:new w(5,2)},uAmp:{value:new w(25,15)}},p={uFreq:{value:new w(2,3)},uAmp:{value:new w(35,10)}},v={uFreq:{value:new ae(4,8,8,1)},uAmp:{value:new ae(25,5,10,10)}},R={uFreq:{value:new w(4,8)},uAmp:{value:new w(10,20)},uPowY:{value:new w(20,2)}},T={mountainDistortion:{uniforms:o,getDistortion:`
      uniform vec3 uAmp;
      uniform vec3 uFreq;
      #define PI 3.14159265358979
      float nsin(float val){
        return sin(val) * 0.5 + 0.5;
      }
      vec3 getDistortion(float progress){
        float movementProgressFix = 0.02;
        return vec3( 
          cos(progress * PI * uFreq.x + uTime) * uAmp.x - cos(movementProgressFix * PI * uFreq.x + uTime) * uAmp.x,
          nsin(progress * PI * uFreq.y + uTime) * uAmp.y - nsin(movementProgressFix * PI * uFreq.y + uTime) * uAmp.y,
          nsin(progress * PI * uFreq.z + uTime) * uAmp.z - nsin(movementProgressFix * PI * uFreq.z + uTime) * uAmp.z
        );
      }
    `,getJS:(f,r)=>{const c=o.uFreq.value,u=o.uAmp.value,S=new _(Math.cos(f*Math.PI*c.x+r)*u.x-Math.cos(.02*Math.PI*c.x+r)*u.x,a(f*Math.PI*c.y+r)*u.y-a(.02*Math.PI*c.y+r)*u.y,a(f*Math.PI*c.z+r)*u.z-a(.02*Math.PI*c.z+r)*u.z),y=new _(2,2,2),g=new _(0,0,-5);return S.multiply(y).add(g)}},xyDistortion:{uniforms:h,getDistortion:`
      uniform vec2 uFreq;
      uniform vec2 uAmp;
      #define PI 3.14159265358979
      vec3 getDistortion(float progress){
        float movementProgressFix = 0.02;
        return vec3( 
          cos(progress * PI * uFreq.x + uTime) * uAmp.x - cos(movementProgressFix * PI * uFreq.x + uTime) * uAmp.x,
          sin(progress * PI * uFreq.y + PI/2. + uTime) * uAmp.y - sin(movementProgressFix * PI * uFreq.y + PI/2. + uTime) * uAmp.y,
          0.
        );
      }
    `,getJS:(f,r)=>{const c=h.uFreq.value,u=h.uAmp.value,S=new _(Math.cos(f*Math.PI*c.x+r)*u.x-Math.cos(.02*Math.PI*c.x+r)*u.x,Math.sin(f*Math.PI*c.y+r+Math.PI/2)*u.y-Math.sin(.02*Math.PI*c.y+r+Math.PI/2)*u.y,0),y=new _(2,.4,1),g=new _(0,0,-3);return S.multiply(y).add(g)}},LongRaceDistortion:{uniforms:p,getDistortion:`
      uniform vec2 uFreq;
      uniform vec2 uAmp;
      #define PI 3.14159265358979
      vec3 getDistortion(float progress){
        float camProgress = 0.0125;
        return vec3( 
          sin(progress * PI * uFreq.x + uTime) * uAmp.x - sin(camProgress * PI * uFreq.x + uTime) * uAmp.x,
          sin(progress * PI * uFreq.y + uTime) * uAmp.y - sin(camProgress * PI * uFreq.y + uTime) * uAmp.y,
          0.
        );
      }
    `,getJS:(f,r)=>{const c=p.uFreq.value,u=p.uAmp.value,S=new _(Math.sin(f*Math.PI*c.x+r)*u.x-Math.sin(.0125*Math.PI*c.x+r)*u.x,Math.sin(f*Math.PI*c.y+r)*u.y-Math.sin(.0125*Math.PI*c.y+r)*u.y,0),y=new _(1,1,0),g=new _(0,0,-5);return S.multiply(y).add(g)}},turbulentDistortion:{uniforms:v,getDistortion:`
      uniform vec4 uFreq;
      uniform vec4 uAmp;
      float nsin(float val){
        return sin(val) * 0.5 + 0.5;
      }
      #define PI 3.14159265358979
      float getDistortionX(float progress){
        return (
          cos(PI * progress * uFreq.r + uTime) * uAmp.r +
          pow(cos(PI * progress * uFreq.g + uTime * (uFreq.g / uFreq.r)), 2. ) * uAmp.g
        );
      }
      float getDistortionY(float progress){
        return (
          -nsin(PI * progress * uFreq.b + uTime) * uAmp.b +
          -pow(nsin(PI * progress * uFreq.a + uTime / (uFreq.b / uFreq.a)), 5.) * uAmp.a
        );
      }
      vec3 getDistortion(float progress){
        return vec3(
          getDistortionX(progress) - getDistortionX(0.0125),
          getDistortionY(progress) - getDistortionY(0.0125),
          0.
        );
      }
    `,getJS:(f,r)=>{const l=v.uFreq.value,c=v.uAmp.value,u=P=>Math.cos(Math.PI*P*l.x+r)*c.x+Math.pow(Math.cos(Math.PI*P*l.y+r*(l.y/l.x)),2)*c.y,S=P=>-a(Math.PI*P*l.z+r)*c.z-Math.pow(a(Math.PI*P*l.w+r/(l.z/l.w)),5)*c.w,y=new _(u(f)-u(f+.007),S(f)-S(f+.007),0),g=new _(-2,-5,0),A=new _(0,0,-10);return y.multiply(g).add(A)}},turbulentDistortionStill:{uniforms:v,getDistortion:`
      uniform vec4 uFreq;
      uniform vec4 uAmp;
      float nsin(float val){
        return sin(val) * 0.5 + 0.5;
      }
      #define PI 3.14159265358979
      float getDistortionX(float progress){
        return (
          cos(PI * progress * uFreq.r) * uAmp.r +
          pow(cos(PI * progress * uFreq.g * (uFreq.g / uFreq.r)), 2. ) * uAmp.g
        );
      }
      float getDistortionY(float progress){
        return (
          -nsin(PI * progress * uFreq.b) * uAmp.b +
          -pow(nsin(PI * progress * uFreq.a / (uFreq.b / uFreq.a)), 5.) * uAmp.a
        );
      }
      vec3 getDistortion(float progress){
        return vec3(
          getDistortionX(progress) - getDistortionX(0.02),
          getDistortionY(progress) - getDistortionY(0.02),
          0.
        );
      }
    `},deepDistortionStill:{uniforms:R,getDistortion:`
      uniform vec4 uFreq;
      uniform vec4 uAmp;
      uniform vec2 uPowY;
      float nsin(float val){
        return sin(val) * 0.5 + 0.5;
      }
      #define PI 3.14159265358979
      float getDistortionX(float progress){
        return (
          sin(progress * PI * uFreq.x) * uAmp.x * 2.
        );
      }
      float getDistortionY(float progress){
        return (
          pow(abs(progress * uPowY.x), uPowY.y) + sin(progress * PI * uFreq.y) * uAmp.y
        );
      }
      vec3 getDistortion(float progress){
        return vec3(
          getDistortionX(progress) - getDistortionX(0.02),
          getDistortionY(progress) - getDistortionY(0.05),
          0.
        );
      }
    `},deepDistortion:{uniforms:R,getDistortion:`
      uniform vec4 uFreq;
      uniform vec4 uAmp;
      uniform vec2 uPowY;
      float nsin(float val){
        return sin(val) * 0.5 + 0.5;
      }
      #define PI 3.14159265358979
      float getDistortionX(float progress){
        return (
          sin(progress * PI * uFreq.x + uTime) * uAmp.x
        );
      }
      float getDistortionY(float progress){
        return (
          pow(abs(progress * uPowY.x), uPowY.y) + sin(progress * PI * uFreq.y + uTime) * uAmp.y
        );
      }
      vec3 getDistortion(float progress){
        return vec3(
          getDistortionX(progress) - getDistortionX(0.02),
          getDistortionY(progress) - getDistortionY(0.02),
          0.
        );
      }
    `,getJS:(f,r)=>{const l=R.uFreq.value,c=R.uAmp.value,u=R.uPowY.value,S=B=>Math.sin(B*Math.PI*l.x+r)*c.x,y=B=>Math.pow(B*u.x,u.y)+Math.sin(B*Math.PI*l.y+r)*c.y,g=new _(S(f)-S(f+.01),y(f)-y(f+.01),0),A=new _(-2,-4,0),P=new _(0,0,-10);return g.multiply(A).add(P)}}},U={uDistortionX:{value:new w(80,3)},uDistortionY:{value:new w(-40,2.5)}};function E(f){return Array.isArray(f)?Math.random()*(f[1]-f[0])+f[0]:Math.random()*f}function L(f){return Array.isArray(f)?f[Math.floor(Math.random()*f.length)]:f}function I(f,r,l=.1,c=.001){let u=(r-f)*l;return Math.abs(u)<c&&(u=r-f),u}class Y{constructor(r,l,c,u,S){d(this,"webgl");d(this,"options");d(this,"colors");d(this,"speed");d(this,"fade");d(this,"mesh");this.webgl=r,this.options=l,this.colors=c,this.speed=u,this.fade=S}init(){const r=this.options,l=new et(new _(0,0,0),new _(0,0,-1)),c=new tt(l,40,1,8,!1),u=new Te;for(const M in c.attributes)u.setAttribute(M,c.attributes[M]);c.index&&u.setIndex(c.index),u.instanceCount=r.lightPairsPerRoadWay*2;const S=r.roadWidth/r.lanesPerRoad,y=[],g=[],A=[];let P;Array.isArray(this.colors)?P=this.colors.map(M=>new G(M)):P=[new G(this.colors)];for(let M=0;M<r.lightPairsPerRoadWay;M++){const te=E(r.carLightsRadius),ie=E(r.carLightsLength),$=E(this.speed);let le=M%r.lanesPerRoad*S-r.roadWidth/2+S/2;const ge=E(r.carWidthPercentage)*S,Ne=E(r.carShiftX)*S;le+=Ne;const xe=E(r.carFloorSeparation)+te*1.3,Se=-E(r.length);y.push(le-ge/2),y.push(xe),y.push(Se),y.push(le+ge/2),y.push(xe),y.push(Se),g.push(te),g.push(ie),g.push($),g.push(te),g.push(ie),g.push($);const K=L(P);A.push(K.r),A.push(K.g),A.push(K.b),A.push(K.r),A.push(K.g),A.push(K.b)}u.setAttribute("aOffset",new Z(new Float32Array(y),3,!1)),u.setAttribute("aMetrics",new Z(new Float32Array(g),3,!1)),u.setAttribute("aColor",new Z(new Float32Array(A),3,!1));const B=new N({fragmentShader:j,vertexShader:z,transparent:!0,uniforms:Object.assign({uTime:{value:0},uTravelLength:{value:r.length},uFade:{value:this.fade}},this.webgl.fogUniforms,(typeof this.options.distortion=="object"?this.options.distortion.uniforms:{})||{})});B.onBeforeCompile=M=>{M.vertexShader=M.vertexShader.replace("#include <getDistortion_vertex>",typeof this.options.distortion=="object"?this.options.distortion.getDistortion:"")};const k=new re(u,B);k.frustumCulled=!1,this.webgl.scene.add(k),this.mesh=k}update(r){this.mesh.material.uniforms.uTime&&(this.mesh.material.uniforms.uTime.value=r)}}const j=`
  #define USE_FOG;
  ${F.fog_pars_fragment}
  varying vec3 vColor;
  varying vec2 vUv; 
  uniform vec2 uFade;
  void main() {
    vec3 color = vec3(vColor);
    float alpha = smoothstep(uFade.x, uFade.y, vUv.x);
    gl_FragColor = vec4(color, alpha);
    if (gl_FragColor.a < 0.0001) discard;
    ${F.fog_fragment}
  }
`,z=`
  #define USE_FOG;
  ${F.fog_pars_vertex}
  attribute vec3 aOffset;
  attribute vec3 aMetrics;
  attribute vec3 aColor;
  uniform float uTravelLength;
  uniform float uTime;
  varying vec2 vUv; 
  varying vec3 vColor; 
  #include <getDistortion_vertex>
  void main() {
    vec3 transformed = position.xyz;
    float radius = aMetrics.r;
    float myLength = aMetrics.g;
    float speed = aMetrics.b;

    transformed.xy *= radius;
    transformed.z *= myLength;

    transformed.z += myLength - mod(uTime * speed + aOffset.z, uTravelLength);
    transformed.xy += aOffset.xy;

    float progress = abs(transformed.z / uTravelLength);
    transformed.xyz += getDistortion(progress);

    vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.);
    gl_Position = projectionMatrix * mvPosition;
    vUv = uv;
    vColor = aColor;
    ${F.fog_vertex}
  }
`;class D{constructor(r,l){d(this,"webgl");d(this,"options");d(this,"mesh");this.webgl=r,this.options=l}init(){const r=this.options,l=new be(1,1),c=new Te;for(const M in l.attributes)c.setAttribute(M,l.attributes[M]);l.index&&c.setIndex(l.index);const u=r.totalSideLightSticks;c.instanceCount=u;const S=r.length/(u-1),y=[],g=[],A=[];let P;Array.isArray(r.colors.sticks)?P=r.colors.sticks.map(M=>new G(M)):P=[new G(r.colors.sticks)];for(let M=0;M<u;M++){const te=E(r.lightStickWidth),ie=E(r.lightStickHeight);y.push((M-1)*S*2+S*Math.random());const $=L(P);g.push($.r),g.push($.g),g.push($.b),A.push(te),A.push(ie)}c.setAttribute("aOffset",new Z(new Float32Array(y),1,!1)),c.setAttribute("aColor",new Z(new Float32Array(g),3,!1)),c.setAttribute("aMetrics",new Z(new Float32Array(A),2,!1));const B=new N({fragmentShader:Ie,vertexShader:ee,side:Q,uniforms:Object.assign({uTravelLength:{value:r.length},uTime:{value:0}},this.webgl.fogUniforms,(typeof r.distortion=="object"?r.distortion.uniforms:{})||{})});B.onBeforeCompile=M=>{M.vertexShader=M.vertexShader.replace("#include <getDistortion_vertex>",typeof this.options.distortion=="object"?this.options.distortion.getDistortion:"")};const k=new re(c,B);k.frustumCulled=!1,this.webgl.scene.add(k),this.mesh=k}update(r){this.mesh.material.uniforms.uTime&&(this.mesh.material.uniforms.uTime.value=r)}}const ee=`
  #define USE_FOG;
  ${F.fog_pars_vertex}
  attribute float aOffset;
  attribute vec3 aColor;
  attribute vec2 aMetrics;
  uniform float uTravelLength;
  uniform float uTime;
  varying vec3 vColor;
  mat4 rotationY( in float angle ) {
    return mat4(
      cos(angle),		0,		sin(angle),	0,
      0,		        1.0,	0,			0,
      -sin(angle),	    0,		cos(angle),	0,
      0, 		        0,		0,			1
    );
  }
  #include <getDistortion_vertex>
  void main(){
    vec3 transformed = position.xyz;
    float width = aMetrics.x;
    float height = aMetrics.y;

    transformed.xy *= vec2(width, height);
    float time = mod(uTime * 60. * 2. + aOffset, uTravelLength);

    transformed = (rotationY(3.14/2.) * vec4(transformed,1.)).xyz;
    transformed.z += - uTravelLength + time;

    float progress = abs(transformed.z / uTravelLength);
    transformed.xyz += getDistortion(progress);

    transformed.y += height / 2.;
    transformed.x += -width / 2.;
    vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.);
    gl_Position = projectionMatrix * mvPosition;
    vColor = aColor;
    ${F.fog_vertex}
  }
`,Ie=`
  #define USE_FOG;
  ${F.fog_pars_fragment}
  varying vec3 vColor;
  void main(){
    vec3 color = vec3(vColor);
    gl_FragColor = vec4(color,1.);
    ${F.fog_fragment}
  }
`;class Fe{constructor(r,l){d(this,"webgl");d(this,"options");d(this,"uTime");d(this,"leftRoadWay");d(this,"rightRoadWay");d(this,"island");this.webgl=r,this.options=l,this.uTime={value:0}}createPlane(r,l,c){const u=this.options,S=100,y=new be(c?u.roadWidth:u.islandWidth,u.length,20,S);let g={uTravelLength:{value:u.length},uColor:{value:new G(c?u.colors.roadColor:u.colors.islandColor)},uTime:this.uTime};c&&(g=Object.assign(g,{uLanes:{value:u.lanesPerRoad},uBrokenLinesColor:{value:new G(u.colors.brokenLines)},uShoulderLinesColor:{value:new G(u.colors.shoulderLines)},uShoulderLinesWidthPercentage:{value:u.shoulderLinesWidthPercentage},uBrokenLinesLengthPercentage:{value:u.brokenLinesLengthPercentage},uBrokenLinesWidthPercentage:{value:u.brokenLinesWidthPercentage}}));const A=new N({fragmentShader:c?Oe:Le,vertexShader:ke,side:Q,uniforms:Object.assign(g,this.webgl.fogUniforms,(typeof u.distortion=="object"?u.distortion.uniforms:{})||{})});A.onBeforeCompile=B=>{B.vertexShader=B.vertexShader.replace("#include <getDistortion_vertex>",typeof this.options.distortion=="object"?this.options.distortion.getDistortion:"")};const P=new re(y,A);return P.rotation.x=-Math.PI/2,P.position.z=-u.length/2,P.position.x+=(this.options.islandWidth/2+u.roadWidth/2)*r,this.webgl.scene.add(P),P}init(){this.leftRoadWay=this.createPlane(-1,this.options.roadWidth,!0),this.rightRoadWay=this.createPlane(1,this.options.roadWidth,!0),this.island=this.createPlane(0,this.options.islandWidth,!1)}update(r){this.uTime.value=r}}const ve=`
  #define USE_FOG;
  varying vec2 vUv; 
  uniform vec3 uColor;
  uniform float uTime;
  #include <roadMarkings_vars>
  ${F.fog_pars_fragment}
  void main() {
    vec2 uv = vUv;
    vec3 color = vec3(uColor);
    #include <roadMarkings_fragment>
    gl_FragColor = vec4(color, 1.);
    ${F.fog_fragment}
  }
`,Le=ve.replace("#include <roadMarkings_fragment>","").replace("#include <roadMarkings_vars>",""),Oe=ve.replace("#include <roadMarkings_fragment>",Ei).replace("#include <roadMarkings_vars>",wi),ke=`
  #define USE_FOG;
  uniform float uTime;
  ${F.fog_pars_vertex}
  uniform float uTravelLength;
  varying vec2 vUv; 
  #include <getDistortion_vertex>
  void main() {
    vec3 transformed = position.xyz;
    vec3 distortion = getDistortion((transformed.y + uTravelLength / 2.) / uTravelLength);
    transformed.x += distortion.x;
    transformed.z += distortion.y;
    transformed.y += -1. * distortion.z;  
    
    vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.);
    gl_Position = projectionMatrix * mvPosition;
    vUv = uv;
    ${F.fog_vertex}
  }
`;class He{constructor(r,l,c=1,u=60){d(this,"container");d(this,"options");d(this,"renderer");d(this,"composer");d(this,"camera");d(this,"scene");d(this,"renderPass");d(this,"bloomPass");d(this,"clock");d(this,"assets");d(this,"disposed");d(this,"road");d(this,"leftCarLights");d(this,"rightCarLights");d(this,"leftSticks");d(this,"fogUniforms");d(this,"fovTarget");d(this,"speedUpTarget");d(this,"speedUp");d(this,"timeOffset");d(this,"resizeObserver");d(this,"resolutionScale");d(this,"frameInterval");d(this,"animateId");d(this,"lastRenderTime");d(this,"resizeTimer");d(this,"isPaused");d(this,"prefersReducedMotion");d(this,"lookAtTarget");var k;this.options=l,this.options.distortion||(this.options.distortion={uniforms:U,getDistortion:Mi}),this.container=r,this.resolutionScale=Math.max(.5,Math.min(1,c)),this.frameInterval=1e3/Math.max(15,Math.min(60,u)),this.animateId=0,this.lastRenderTime=0,this.resizeTimer=null,this.isPaused=!1,this.prefersReducedMotion=typeof window<"u"&&!!((k=window.matchMedia)!=null&&k.call(window,"(prefers-reduced-motion: reduce)").matches),this.lookAtTarget=new _;const S=Math.min(window.devicePixelRatio||1,1.5),y=Math.max(1,Math.round(r.offsetWidth*this.resolutionScale)),g=Math.max(1,Math.round(r.offsetHeight*this.resolutionScale));this.renderer=new Ze({antialias:!1,alpha:!1,stencil:!1,powerPreference:"low-power"}),this.renderer.setPixelRatio(S),this.renderer.setSize(y,g,!1),this.renderer.domElement.style.display="block",this.renderer.domElement.style.width="100%",this.renderer.domElement.style.height="100%";const A=this.renderer.capabilities.isWebGL2?Math.min(4,this.renderer.capabilities.maxSamples||0):0;this.composer=new gt(this.renderer,{multisampling:A}),this.composer.setSize(y,g,!1),r.appendChild(this.renderer.domElement);const P=r.offsetHeight>0?r.offsetWidth/r.offsetHeight:16/9;this.camera=new Re(l.fov,P,.1,1e4),this.camera.position.z=-5,this.camera.position.y=8,this.camera.position.x=0,this.scene=new he,this.scene.background=new G(l.colors.background);const B=new Qe(l.colors.background,l.length*.2,l.length*500);if(this.scene.fog=B,this.fogUniforms={fogColor:{value:B.color},fogNear:{value:B.near},fogFar:{value:B.far}},this.clock=new Je,this.assets={},this.disposed=!1,this.road=new Fe(this,l),this.leftCarLights=new Y(this,l,l.colors.leftCars,l.movingAwaySpeed,new w(0,1-l.carLightsFade)),this.rightCarLights=new Y(this,l,l.colors.rightCars,l.movingCloserSpeed,new w(1,0+l.carLightsFade)),this.leftSticks=new D(this,l),this.fovTarget=l.fov,this.speedUpTarget=0,this.speedUp=0,this.timeOffset=0,this.tick=this.tick.bind(this),this.init=this.init.bind(this),this.setSize=this.setSize.bind(this),this.onMouseDown=this.onMouseDown.bind(this),this.onMouseUp=this.onMouseUp.bind(this),this.onWindowResize=this.onWindowResize.bind(this),this.scheduleResize=this.scheduleResize.bind(this),this.onVisibilityChange=this.onVisibilityChange.bind(this),typeof ResizeObserver<"u"){const M=new ResizeObserver(()=>{this.scheduleResize()});M.observe(r),this.resizeObserver=M}else window.addEventListener("resize",this.scheduleResize);document.addEventListener("visibilitychange",this.onVisibilityChange)}scheduleResize(){this.disposed||(this.resizeTimer!==null&&window.clearTimeout(this.resizeTimer),this.resizeTimer=window.setTimeout(this.onWindowResize,120))}onWindowResize(){if(this.disposed||!this.container)return;const r=this.container.offsetWidth,l=this.container.offsetHeight;if(r<=0||l<=0)return;const c=Math.max(1,Math.round(r*this.resolutionScale)),u=Math.max(1,Math.round(l*this.resolutionScale));this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)),this.renderer.setSize(c,u,!1),this.camera.aspect=r/l,this.camera.updateProjectionMatrix(),this.composer.setSize(c,u,!1)}initPasses(){this.renderPass=new gi(this.scene,this.camera),this.bloomPass=new bi(this.camera,new mi({luminanceThreshold:.2,luminanceSmoothing:.08,mipmapBlur:!0,intensity:.9,resolutionScale:.5})),this.renderPass.renderToScreen=!1,this.bloomPass.renderToScreen=!0,this.composer.addPass(this.renderPass),this.composer.addPass(this.bloomPass)}loadAssets(){return Promise.resolve()}init(){this.initPasses();const r=this.options;this.road.init(),this.leftCarLights.init(),this.leftCarLights.mesh.position.setX(-r.roadWidth/2-r.islandWidth/2),this.rightCarLights.init(),this.rightCarLights.mesh.position.setX(r.roadWidth/2+r.islandWidth/2),this.leftSticks.init(),this.leftSticks.mesh.position.setX(-(r.roadWidth+r.islandWidth/2)),this.container.addEventListener("mousedown",this.onMouseDown),this.container.addEventListener("mouseup",this.onMouseUp),this.container.addEventListener("mouseout",this.onMouseUp),this.prefersReducedMotion?(this.update(.016),this.render(.016)):this.animateId=requestAnimationFrame(this.tick)}onVisibilityChange(){this.disposed||this.prefersReducedMotion||(document.hidden?(this.isPaused=!0,this.animateId&&(cancelAnimationFrame(this.animateId),this.animateId=0),this.clock.stop()):this.isPaused&&(this.isPaused=!1,this.lastRenderTime=0,this.clock.start(),this.animateId=requestAnimationFrame(this.tick)))}onMouseDown(r){this.options.onSpeedUp&&this.options.onSpeedUp(r),this.fovTarget=this.options.fovSpeedUp,this.speedUpTarget=this.options.speedUp}onMouseUp(r){this.options.onSlowDown&&this.options.onSlowDown(r),this.fovTarget=this.options.fov,this.speedUpTarget=0}update(r){const l=Math.min(r,.05),c=Math.exp(-(-60*Math.log2(1-.1))*l);this.speedUp+=I(this.speedUp,this.speedUpTarget,c,1e-5),this.timeOffset+=this.speedUp*l;const u=this.clock.elapsedTime+this.timeOffset;this.rightCarLights.update(u),this.leftCarLights.update(u),this.leftSticks.update(u),this.road.update(u);let S=!1;const y=I(this.camera.fov,this.fovTarget,c);if(y!==0&&(this.camera.fov+=y*l*6,S=!0),typeof this.options.distortion=="object"&&this.options.distortion.getJS){const g=this.options.distortion.getJS(.025,u);this.lookAtTarget.set(this.camera.position.x+g.x,this.camera.position.y+g.y,this.camera.position.z+g.z),this.camera.lookAt(this.lookAtTarget),S=!0}S&&this.camera.updateProjectionMatrix()}render(r){this.composer.render(r)}dispose(){this.disposed=!0,this.isPaused=!0,this.animateId&&(cancelAnimationFrame(this.animateId),this.animateId=0),this.resizeTimer!==null&&(window.clearTimeout(this.resizeTimer),this.resizeTimer=null),this.resizeObserver?this.resizeObserver.disconnect():window.removeEventListener("resize",this.scheduleResize),document.removeEventListener("visibilitychange",this.onVisibilityChange),this.scene&&(this.scene.traverse(r=>{const l=r;l.geometry&&l.geometry.dispose(),l.material&&(Array.isArray(l.material)?l.material.forEach(c=>c.dispose()):l.material.dispose())}),this.scene.clear()),this.composer&&this.composer.dispose(),this.renderer&&(this.renderer.dispose(),this.renderer.forceContextLoss()),this.container&&(this.container.removeEventListener("mousedown",this.onMouseDown),this.container.removeEventListener("mouseup",this.onMouseUp),this.container.removeEventListener("mouseout",this.onMouseUp))}setSize(r,l,c){this.composer.setSize(r,l,c)}tick(r=performance.now()){if(this.disposed||this.isPaused||(this.animateId=requestAnimationFrame(this.tick),this.lastRenderTime&&r-this.lastRenderTime<this.frameInterval-1.5))return;this.lastRenderTime=r;const l=this.clock.getDelta();this.update(l),this.render(l)}}const me=async()=>{if(s){s.dispose();const u=i.value;if(u)for(;u.firstChild;)u.removeChild(u.firstChild)}const f=i.value;if(!f)return;const l={...{...n,...t.effectOptions}};typeof l.distortion=="string"&&(l.distortion=T[l.distortion]);const c=new He(f,l,t.resolutionScale,t.maxFps);s=c,await c.loadAssets(),!c.disposed&&c.init()};return rt(()=>{me()}),nt(()=>{s&&(s.dispose(),s=null)}),at(()=>t.effectOptions,()=>{me()},{deep:!0}),(f,r)=>(lt(),ot("div",{ref_key:"hyperspeedContainer",ref:i,class:"hyperspeed-container"},null,512))}}),Bi=ut(Pi,[["__scopeId","data-v-81aa96c8"]]);export{Bi as default};
