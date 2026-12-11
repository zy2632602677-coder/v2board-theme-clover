import{d as no,r as J,g as ao,M as io,a as Oe,o as Be,b as K,a3 as ro,e as so,aB as lo,n as co,_ as vo}from"./index-DWE3Khhm.js";import{q as uo,e as mo,P as po,p as O,G as Z,y as C,z as $,i as se,M as k,g as ho,A as _e,h as Xe,f as M,m as B,n as ee,H as Ye,J as qe,K as le,O as ce,Q as Me,X as fo}from"./three.module-gi1hcZNz.js";const wo={key:0,class:"planet-fallback","aria-hidden":"true"},He=`
  varying vec3 vNormalView;
  varying vec3 vNormalWorld;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    vLocalPos = position;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vec4 mvPosition = viewMatrix * worldPosition;
    vViewPos = -mvPosition.xyz;
    vNormalView = normalize(normalMatrix * normal);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`,go=`
  precision highp float;

  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec3 uEyePos;

  varying vec3 vNormalView;
  varying vec3 vNormalWorld;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  float hash31(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3D(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(
        mix(hash31(i + vec3(0, 0, 0)), hash31(i + vec3(1, 0, 0)), f.x),
        mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x),
        f.y
      ),
      mix(
        mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x),
        mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    mat3 rot = mat3(
      0.00,  0.80,  0.60,
     -0.80,  0.36, -0.48,
     -0.60, -0.48,  0.64
    );
    for (int i = 0; i < 5; i++) {
      v += a * noise3D(p);
      p = rot * p * 2.08 + vec3(2.1, 7.5, 3.8);
      a *= 0.5;
    }
    return v;
  }

  float terrainElevation(vec3 p) {
    vec3 q = vec3(
      fbm(p * 1.85 + vec3(0.3, 1.1, 0.7)),
      fbm(p * 1.85 + vec3(4.6, 2.3, 1.9)),
      fbm(p * 1.85 + vec3(1.7, 6.2, 5.4))
    );
    return fbm(p * 2.35 + q * 0.88);
  }

  void main() {
    vec3 p = normalize(vLocalPos);
    vec3 V = normalize(vViewPos);
    vec3 L = normalize(uSunDir);

    // 真实地形凹凸梯度
    float eps = 0.016;
    float h = terrainElevation(p);
    float hx = terrainElevation(normalize(p + vec3(eps, 0.0, 0.0)));
    float hy = terrainElevation(normalize(p + vec3(0.0, eps, 0.0)));
    float hz = terrainElevation(normalize(p + vec3(0.0, 0.0, eps)));
    vec3 grad = vec3(hx - h, hy - h, hz - h) / eps;

    float coastLine = 0.49;
    float isLand = smoothstep(coastLine - 0.018, coastLine + 0.025, h);
    float shallowMask = smoothstep(coastLine - 0.085, coastLine, h) * (1.0 - isLand);
    float highlandMask = smoothstep(0.58, 0.72, h);
    float snowPeakMask = smoothstep(0.71, 0.83, h);
    float polarIce = smoothstep(0.68, 0.88, abs(p.y) + (h - 0.5) * 0.22);

    // 陆地赋予细腻立体凹凸法线，海面保持平滑镜面感
    vec3 N = normalize(vNormalWorld - grad * mix(0.015, 0.115, isLand));
    vec3 Nview = normalize(vNormalView);

    // 丰饶生态调色板：深海靛蓝 -> 浅滩琉璃青 -> 翡翠薄荷绿洲 -> 紫罗兰矿脉高地 -> 珍珠白雪峰
    vec3 abyssalOcean  = vec3(0.082, 0.165, 0.365); // 深邃星海蓝
    vec3 cobaltOcean   = vec3(0.135, 0.345, 0.685); // 皇家钴蓝海面
    vec3 lagoonCyan    = vec3(0.110, 0.745, 0.835); // 大陆架浅滩冰川青
    vec3 emeraldLush   = vec3(0.165, 0.675, 0.585); // 丰饶翡翠绿洲
    vec3 mintPlateau   = vec3(0.420, 0.790, 0.695); // 清透薄荷高地
    vec3 violetMineral = vec3(0.545, 0.475, 0.865); // 星球特有紫晶山脉带
    vec3 warmAmber     = vec3(0.925, 0.685, 0.485); // 暖珊瑚琥珀谷地
    vec3 snowAlabaster = vec3(0.955, 0.972, 0.995); // 皑皑雪峰与极冠

    // 海洋分层
    vec3 oceanCol = mix(abyssalOcean, cobaltOcean, smoothstep(0.24, coastLine - 0.04, h));
    oceanCol = mix(oceanCol, lagoonCyan, shallowMask * 0.88);

    // 大陆生态群落（随纬度与局部噪声自然过渡绿洲、紫晶山脊与暖琥珀台地）
    float biomeNoise = fbm(p * 3.8 + vec3(4.2, 1.5, 2.7));
    vec3 landCol = mix(emeraldLush, mintPlateau, smoothstep(0.35, 0.68, biomeNoise));
    landCol = mix(landCol, warmAmber, smoothstep(0.64, 0.86, biomeNoise) * (1.0 - abs(p.y)) * 0.55);
    landCol = mix(landCol, violetMineral, highlandMask * 0.62);
    landCol = mix(landCol, snowAlabaster, max(snowPeakMask, polarIce * 0.85));

    vec3 surfaceCol = mix(oceanCol, landCol, isLand);

    // 双层灵动体积流云与云层投影
    vec3 cloudCoord = p * 2.85 + vec3(uTime * 0.022, -uTime * 0.006, uTime * 0.014);
    float cloudSwirl = fbm(cloudCoord + vec3(fbm(cloudCoord * 1.4) * 0.55));
    float cloudAlpha = smoothstep(0.50, 0.76, cloudSwirl) * 0.72;

    float shadowSwirl = fbm(cloudCoord - L * 0.035 + vec3(fbm(cloudCoord * 1.4) * 0.55));
    float cloudShadow = smoothstep(0.52, 0.76, shadowSwirl) * 0.22;
    surfaceCol *= (1.0 - cloudShadow * (1.0 - cloudAlpha));

    // 光照计算：温暖日光 + 淡雅天光包裹（契合淡灰亮色页面，避免背光面沉闷死黑）
    float NdotL = dot(N, L);
    float dayLight = smoothstep(-0.26, 0.88, NdotL);
    float skyFill = 0.34; // 充足的太空环境漫射光，让暗面依然通透有层次

    // 页面淡灰/冷紫漫反射补光
    vec3 hemiDir = normalize(vec3(0.25, -0.8, 0.55));
    float bounceLight = max(dot(N, hemiDir), 0.0) * 0.24;

    // 海洋波光镜面反射（随球体旋转在海面闪烁高光，陆地则柔和哑光）
    vec3 worldView = normalize(uEyePos - vWorldPos);
    vec3 H = normalize(L + worldView);
    float oceanSpec = pow(max(dot(N, H), 0.0), 56.0) * (1.0 - isLand) * (1.0 - cloudAlpha * 0.8) * 0.68;
    float landSpec = pow(max(dot(N, H), 0.0), 18.0) * isLand * 0.12;

    // 行星环微弱投影
    float ringBand = abs(p.y * 0.90 + p.x * 0.22);
    float ringShade = 1.0 - (1.0 - smoothstep(0.02, 0.14, ringBand)) * smoothstep(0.0, 0.5, NdotL) * 0.14;

    vec3 color = surfaceCol * (skyFill + dayLight * 0.86) * ringShade;
    color += vec3(0.76, 0.82, 0.96) * bounceLight;

    // 叠加洁白流云（受光侧亮白，晨昏线处泛淡紫粉霞光）
    float twilight = smoothstep(-0.22, 0.08, NdotL) * (1.0 - smoothstep(0.08, 0.42, NdotL));
    vec3 cloudTint = mix(vec3(0.68, 0.74, 0.92), vec3(0.99, 0.995, 1.0), dayLight);
    cloudTint = mix(cloudTint, vec3(0.96, 0.78, 0.88), twilight * 0.55);
    color = mix(color, cloudTint, cloudAlpha);

    // 海洋与冰晶高光
    color += vec3(0.88, 0.97, 1.0) * (oceanSpec + landSpec) * smoothstep(-0.08, 0.35, NdotL);

    // 背光侧璀璨星轨城市群灯火（青色与暖金双色微光星群）
    float nightMask = smoothstep(0.14, -0.32, NdotL) * (1.0 - cloudAlpha * 0.65);
    float cityCluster = smoothstep(0.70, 0.82, noise3D(p * 20.0)) * isLand;
    vec3 cityCol = mix(vec3(0.38, 0.86, 1.0), vec3(1.0, 0.80, 0.46), hash31(floor(p * 24.0)));
    color += cityCol * cityCluster * nightMask * 0.85;

    // 多彩虹彩大气菲涅尔边缘光（天青 -> 电光靛紫 -> 柔粉极光）
    float fresnel = pow(1.0 - max(dot(Nview, V), 0.0), 2.85);
    float sunRim = clamp(NdotL * 0.55 + 0.55, 0.22, 1.0);
    vec3 rimSpectrum = mix(
      vec3(0.48, 0.42, 0.95), // 背光侧靛紫极光
      vec3(0.32, 0.84, 1.00), // 向阳侧冰川天青
      clamp(p.y * 0.5 + 0.5, 0.0, 1.0)
    );
    rimSpectrum = mix(rimSpectrum, vec3(0.94, 0.62, 0.92), twilight * 0.45);
    color += rimSpectrum * fresnel * (0.52 + 0.42 * sunRim);

    gl_FragColor = vec4(color, 1.0);
  }
`,Mo=`
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec3 vNormalWorld;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPosition.xyz;
    vNormalView = normalize(normalMatrix * normal);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`,yo=`
  precision highp float;

  uniform vec3 uSunDir;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec3 vNormalWorld;
  varying vec3 vLocalPos;

  void main() {
    vec3 V = normalize(vViewPos);
    // BackSide 球体：中心法线为 -1，外边缘法线趋近 0，确保在球壳最外圈完全归零绝不截断
    float rimFactor = clamp(0.74 + dot(vNormalView, V), 0.0, 1.0);
    float halo = pow(rimFactor, 3.6);
    float sunSide = clamp(dot(vNormalWorld, normalize(uSunDir)) * 0.45 + 0.65, 0.3, 1.0);

    float gradMix = clamp(normalize(vLocalPos).y * 0.5 + 0.5, 0.0, 1.0);
    vec3 col = mix(vec3(0.45, 0.42, 0.96), vec3(0.22, 0.78, 0.98), gradMix);
    gl_FragColor = vec4(col, halo * 0.32 * sunSide);
  }
`,Po=`
  varying vec2 vPos;
  varying vec3 vWorldPos;

  void main() {
    vPos = position.xy;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`,xo=`
  precision highp float;

  uniform float uInnerRadius;
  uniform float uOuterRadius;
  uniform vec3 uSunDir;

  varying vec2 vPos;
  varying vec3 vWorldPos;

  void main() {
    float r = length(vPos);
    float t = clamp((r - uInnerRadius) / (uOuterRadius - uInnerRadius), 0.0, 1.0);

    // 内外圈丝滑渐隐，杜绝任何生硬边缘
    float edgeFade = smoothstep(0.0, 0.09, t) * (1.0 - smoothstep(0.84, 1.0, t));

    float microRings = sin(t * 130.0) * 0.5 + 0.5;
    float harmonicBands = sin(t * 28.0 + 0.6) * 0.5 + 0.5;
    float cassiniDiv = smoothstep(0.018, 0.055, abs(t - 0.57));
    float enckeGap = smoothstep(0.010, 0.030, abs(t - 0.28));

    float density = (0.30 + 0.44 * harmonicBands + 0.26 * microRings) * cassiniDiv * enckeGap;

    vec3 sunDir = normalize(uSunDir);
    float sunAlign = dot(normalize(vWorldPos), sunDir);
    float umbra = smoothstep(-0.84, -0.28, sunAlign);

    // 虹彩冰晶色带：天青 -> 靛紫 -> 珍珠粉白
    vec3 cyanIce     = vec3(0.24, 0.78, 0.96);
    vec3 indigoGlass = vec3(0.46, 0.44, 0.94);
    vec3 rosePearl   = vec3(0.86, 0.64, 0.92);
    vec3 silverSnow  = vec3(0.94, 0.96, 1.00);

    vec3 col = mix(indigoGlass, cyanIce, smoothstep(0.15, 0.58, t));
    col = mix(col, rosePearl, smoothstep(0.58, 0.88, t) * 0.72);
    col = mix(col, silverSnow, microRings * 0.36);
    col *= (0.58 + 0.42 * umbra);

    float alpha = edgeFade * density * 0.54;
    if (alpha < 0.006) discard;

    gl_FragColor = vec4(col, alpha);
  }
`,So=no({__name:"PlanetSketch",props:{pointerX:{default:0},pointerY:{default:0}},emits:["longitude-change"],setup(je,{emit:Ue}){const _=je,Qe=Ue,oe=J(),ye=J(),X=J(!1),de=J(!1),ve=J(!0);let p=null,Y=null,y=null,te=null,q=null,H=null,Pe=!0,xe=.52,ue=0,me=0,I=0,j=.52,pe=.25,Se=0,be=!1,he=0,fe=0,T=null;const l=[];function Le(o,e,a){const r=(90-o)*(Math.PI/180),u=(e+180)*(Math.PI/180);return new O(-a*Math.sin(r)*Math.cos(u),a*Math.cos(r),a*Math.sin(r)*Math.sin(u))}function Je(o){const e=new Z,a=new le({color:8246268,transparent:!0,opacity:.26}),r=new le({color:10859772,transparent:!0,opacity:.11});l.push(a,r),[-55,-25,0,25,55].forEach(n=>{const s=[];for(let m=0;m<=96;m++)s.push(Le(n,m/96*360-180,o));const t=new B().setFromPoints(s);l.push(t),e.add(new ce(t,n===0?a:r))});for(let n=0;n<180;n+=30){const s=[];for(let m=0;m<=96;m++){const c=m/96*Math.PI*2;s.push(new O(o*Math.sin(c)*Math.cos(n*Math.PI/180),o*Math.cos(c),o*Math.sin(c)*Math.sin(n*Math.PI/180)))}const t=new B().setFromPoints(s);l.push(t),e.add(new ce(t,r))}return e}function Ke(o){const a=new Float32Array(1260),r=new Float32Array(420*3),u=[new M(6809849),new M(10859772),new M(7268279),new M(16361684),new M(16639626)];for(let t=0;t<420;t++){const c=(1-2*((t+.5)/420))*.86,g=Math.sqrt(Math.max(0,1-c*c)),P=t*2.39996323,h=(Math.sin(t*12.9898)*.5+.5)*.14,v=o*(1.006+h*.004);a[t*3]=Math.cos(P)*g*v,a[t*3+1]=c*v,a[t*3+2]=Math.sin(P)*g*v;const b=u[t%u.length];r[t*3]=b.r,r[t*3+1]=b.g,r[t*3+2]=b.b}const n=new B;n.setAttribute("position",new ee(a,3)),n.setAttribute("color",new ee(r,3));const s=new Ye({size:.022,vertexColors:!0,transparent:!0,opacity:.72,sizeAttenuation:!0,depthWrite:!1});return l.push(n,s),new qe(n,s)}const ne=[],ae=[];function Ze(o){const e=new Z,a=[{lat:35.6,lon:139.7,color:3718648},{lat:22.3,lon:114.2,color:8490232},{lat:1.3,lon:103.8,color:3462041},{lat:37.5,lon:127,color:6809849},{lat:25,lon:121.5,color:12616956},{lat:51.5,lon:-.1,color:3718648},{lat:50.1,lon:8.6,color:8490232},{lat:37.7,lon:-122.4,color:16020150},{lat:34,lon:-118.2,color:16498468},{lat:40.7,lon:-74,color:3718648},{lat:-33.8,lon:151.2,color:3462041},{lat:25.2,lon:55.3,color:16498468},{lat:-23.5,lon:-46.6,color:12616956},{lat:48.8,lon:2.3,color:6809849},{lat:13.7,lon:100.5,color:16020150},{lat:43.6,lon:-79.3,color:3462041}],r=new $(.022,12,12),u=new Me({color:16777215}),n=new _e(.03,.054,24);l.push(r,u,n);const s=a.map(c=>{const g=Le(c.lat,c.lon,o*1.008),P=new k(r,u);P.position.copy(g),e.add(P);const h=new Me({color:c.color,transparent:!0,opacity:.85,side:Xe,depthWrite:!1});l.push(h);const v=new k(n,h);return v.position.copy(g.clone().multiplyScalar(1.003)),v.lookAt(g.clone().multiplyScalar(2)),e.add(v),ae.push(v),{pos:g,color:new M(c.color)}}),t=[[1,0],[1,2],[0,7],[2,11],[11,6],[6,5],[5,9],[9,7],[7,8],[2,10],[3,0],[6,13],[9,12],[1,14],[9,15],[4,0]],m=new $(.018,10,10);return l.push(m),t.forEach(([c,g],P)=>{const h=s[c],v=s[g],b=h.pos.distanceTo(v.pos),W=h.pos.clone().add(v.pos).multiplyScalar(.5).normalize().multiplyScalar(o+b*.27),G=new fo(h.pos,W,v.pos),z=G.getPoints(48),N=new Float32Array(z.length*3);for(let S=0;S<z.length;S++){const L=h.color.clone().lerp(v.color,S/(z.length-1));N[S*3]=L.r,N[S*3+1]=L.g,N[S*3+2]=L.b}const R=new B().setFromPoints(z);R.setAttribute("color",new ee(N,3));const E=new le({vertexColors:!0,transparent:!0,opacity:.56});l.push(R,E),e.add(new ce(R,E));const A=new Me({color:h.color.clone().lerp(new M(16777215),.55),transparent:!0,opacity:.96});l.push(A);const V=new k(m,A);e.add(V),ne.push({curve:G,mesh:V,speed:.24+P%5*.045,offset:P*.17%1})}),e}function $e(){var We;const o=oe.value,e=ye.value;if(!o||!e)return;try{p=new uo({canvas:e,antialias:!0,alpha:!0,powerPreference:"high-performance"})}catch{ve.value=!1,de.value=!0;return}const a=Math.max(o.clientWidth,320),r=Math.max(o.clientHeight,320);p.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),p.setSize(a,r,!1),p.setClearColor(0,0),Y=new mo,y=new po(32,a/r,.1,60),y.position.set(0,.1,8.45),y.lookAt(0,0,0);const u=new O(-1.3,1.05,1.55).normalize(),n=new Z;n.rotation.z=C.degToRad(-16),n.rotation.x=C.degToRad(15),Y.add(n);const s=new Z;n.add(s);const t=1.06,m=new $(t,96,96),c={uTime:{value:0},uSunDir:{value:u},uEyePos:{value:y.position}},g=new se({vertexShader:He,fragmentShader:go,uniforms:c});l.push(m,g);const P=new k(m,g);P.renderOrder=1,s.add(P);const h=new $(t*1.15,64,64),v=new se({vertexShader:Mo,fragmentShader:yo,uniforms:{uSunDir:{value:u}},side:ho,transparent:!0,depthWrite:!1});l.push(h,v);const b=new k(h,v);b.renderOrder=2,n.add(b),s.add(Je(t*1.004)),s.add(Ke(t)),s.add(Ze(t));const W=t*1.28,G=t*1.84,z=new _e(W,G,160,4),N=new se({vertexShader:Po,fragmentShader:xo,uniforms:{uInnerRadius:{value:W},uOuterRadius:{value:G},uSunDir:{value:u}},side:Xe,transparent:!0,depthWrite:!1});l.push(z,N);const R=new k(z,N);R.rotation.x=Math.PI/2,R.renderOrder=3,n.add(R);const E=220,A=new Float32Array(E*3),V=new Float32Array(E*3),S=[new M(3718648),new M(8490232),new M(12616956),new M(3462041),new M(16020150)];for(let i=0;i<E;i++){const f=Math.random()*Math.PI*2,d=W*.95+Math.random()*(G-W)*1.15,x=(Math.random()-.5)*.12;A[i*3]=Math.cos(f)*d,A[i*3+1]=x,A[i*3+2]=Math.sin(f)*d;const Q=S[i%S.length];V[i*3]=Q.r,V[i*3+1]=Q.g,V[i*3+2]=Q.b}const L=new B;L.setAttribute("position",new ee(A,3)),L.setAttribute("color",new ee(V,3));const Ce=new Ye({size:.028,vertexColors:!0,transparent:!0,opacity:.78,sizeAttenuation:!0,depthWrite:!1});l.push(L,Ce);const ze=new qe(L,Ce);n.add(ze);const U=new Z;U.rotation.x=C.degToRad(-9),U.rotation.z=C.degToRad(7),n.add(U);const ie=t*1.94,Ne=[];for(let i=0;i<=128;i++){const f=i/128*Math.PI*2;Ne.push(new O(Math.cos(f)*ie,0,Math.sin(f)*ie))}const Re=new B().setFromPoints(Ne),Ae=new le({color:8490232,transparent:!0,opacity:.18});l.push(Re,Ae),U.add(new ce(Re,Ae));const Ve=(i,f)=>{const d=new $(i,32,32),x=new se({vertexShader:He,fragmentShader:`
        precision highp float;
        uniform vec3 uSunDir;
        uniform vec3 uTint;
        varying vec3 vNormalWorld;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          float diff = clamp(dot(normalize(vNormalWorld), normalize(uSunDir)) * 0.72 + 0.42, 0.22, 1.0);
          float rim = pow(1.0 - max(dot(normalize(vNormalView), normalize(vViewPos)), 0.0), 2.4);
          vec3 base = mix(vec3(0.22, 0.26, 0.44), uTint, diff);
          base += vec3(0.75, 0.92, 1.0) * rim * 0.55;
          gl_FragColor = vec4(base, 1.0);
        }
      `,uniforms:{uSunDir:{value:u},uTint:{value:f}}});return l.push(d,x),new k(d,x)},De=Ve(.064,new O(.84,.86,.98));U.add(De);const ke=Ve(.038,new O(.56,.9,.99));n.add(ke);const oo=typeof window<"u"&&((We=window.matchMedia)==null?void 0:We.call(window,"(prefers-reduced-motion: reduce)").matches);let Ie=performance.now(),Te=0;const Fe=i=>{if(te=requestAnimationFrame(Fe),!Pe||!p||!Y||!y)return;const f=Math.min((i-Ie)/1e3,.05);Ie=i;const d=i*.001;if(c.uTime.value=d,be){const w=_.pointerX-Se;Math.abs(w)>1e-4&&(I+=w*.44)}Se=_.pointerX,be=!0,I*=.93,Math.abs(I)<5e-5&&(I=0),ue+=I,!oo&&!X.value&&(xe+=f*.14);const x=xe+_.pointerX*1.48+ue,Q=C.degToRad(15)+C.clamp(_.pointerY*.22+me,-.32,.36);j+=(x-j)*.085,pe+=(Q-pe)*.075,s.rotation.y=j,n.rotation.x=pe,n.rotation.y=_.pointerX*.15,ze.rotation.y=d*.05+j*.2;const ge=d*.28+.8;De.position.set(Math.cos(ge)*ie,Math.sin(ge*2)*.035,Math.sin(ge)*ie);const Ge=-d*.46+2.4,Ee=t*1.56;ke.position.set(Math.cos(Ge)*Ee,.03,Math.sin(Ge)*Ee);for(let w=0;w<ne.length;w++){const D=ne[w],re=(d*D.speed+D.offset)%1;D.curve.getPoint(re,D.mesh.position);const to=Math.sin(re*Math.PI);D.mesh.scale.setScalar(.6+to*.85)}for(let w=0;w<ae.length;w++){const D=ae[w],re=.84+.3*Math.sin(d*2.5+w*.8);D.scale.setScalar(re)}if(Te++,Te%4===0){const w=(C.radToDeg(j)%360+540)%360-180;Qe("longitude-change",Math.round(w))}p.render(Y,y)};de.value=!0,te=requestAnimationFrame(Fe),q=new ResizeObserver(i=>{const f=i[0];if(!f||!p||!y)return;const d=Math.max(f.contentRect.width,200),x=Math.max(f.contentRect.height,200);p.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),p.setSize(d,x,!1),y.aspect=d/x,y.position.z=d<x?8.45/Math.max(d/x,.72):8.45,y.updateProjectionMatrix()}),q.observe(o),H=new IntersectionObserver(i=>{i[0]&&(Pe=i[0].isIntersecting)},{threshold:.02}),H.observe(o)}function eo(o){var e,a;X.value=!0,T=o.pointerId,he=o.clientX,fe=o.clientY,(a=(e=oe.value)==null?void 0:e.setPointerCapture)==null||a.call(e,o.pointerId),window.addEventListener("pointermove",we),window.addEventListener("pointerup",F),window.addEventListener("pointercancel",F)}function we(o){if(!X.value||T!==null&&o.pointerId!==T)return;const e=o.clientX-he,a=o.clientY-fe;he=o.clientX,fe=o.clientY,ue+=e*.0078,I=e*.0034,me=C.clamp(me+a*.003,-.25,.25)}function F(o){var e,a;T!==null&&o.pointerId===T&&((a=(e=oe.value)==null?void 0:e.releasePointerCapture)==null||a.call(e,o.pointerId)),X.value=!1,T=null,window.removeEventListener("pointermove",we),window.removeEventListener("pointerup",F),window.removeEventListener("pointercancel",F)}return ao(()=>{$e()}),io(()=>{te!==null&&cancelAnimationFrame(te),q==null||q.disconnect(),H==null||H.disconnect(),window.removeEventListener("pointermove",we),window.removeEventListener("pointerup",F),window.removeEventListener("pointercancel",F),ne.length=0,ae.length=0,l.forEach(o=>o.dispose()),l.length=0,p==null||p.dispose(),p=null,Y=null,y=null}),(o,e)=>(Be(),Oe("div",{ref_key:"stageRef",ref:oe,class:co(["planet-3d-stage",{"is-dragging":X.value,"is-ready":de.value}]),onPointerdown:eo},[e[1]||(e[1]=K("div",{class:"planet-ambient-bloom","aria-hidden":"true"},null,-1)),ro(K("canvas",{ref_key:"canvasRef",ref:ye,class:"planet-canvas"},null,512),[[lo,ve.value]]),ve.value?so("",!0):(Be(),Oe("div",wo,[...e[0]||(e[0]=[K("div",{class:"fallback-sphere"},null,-1),K("div",{class:"fallback-ring"},null,-1)])])),e[2]||(e[2]=K("div",{class:"planet-ground-glow","aria-hidden":"true"},null,-1))],34))}}),Co=vo(So,[["__scopeId","data-v-ce623162"]]);export{Co as default};
