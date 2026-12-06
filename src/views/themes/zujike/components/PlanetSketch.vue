<!-- 七号星球：无边界融合立体多彩生态行星（鼠标左右丝滑自转 + 拖拽惯性 + 虹彩星环 + 多彩星轨飞线） -->
<template>
  <div
    ref="stageRef"
    class="planet-3d-stage"
    :class="{ 'is-dragging': isDragging, 'is-ready': isReady }"
    @pointerdown="onPointerDown"
  >
    <!-- 柔和渐变背光星云（无硬边，自然消融于淡灰页面背景） -->
    <div class="planet-ambient-bloom" aria-hidden="true"></div>

    <!-- 全透明无截断 WebGL 画布 -->
    <canvas v-show="webglAvailable" ref="canvasRef" class="planet-canvas"></canvas>

    <!-- 无 WebGL 环境降级立体多彩球体 -->
    <div v-if="!webglAvailable" class="planet-fallback" aria-hidden="true">
      <div class="fallback-sphere"></div>
      <div class="fallback-ring"></div>
    </div>

    <!-- 柔和悬浮环境色投影 -->
    <div class="planet-ground-glow" aria-hidden="true"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
// @ts-ignore - 项目未安装 @types/three，直接复用现有 three 运行时模块
import * as THREE from 'three'

const props = withDefaults(
  defineProps<{
    /** 整屏水平指针归一化坐标 (-1 ~ 1) */
    pointerX?: number
    /** 整屏垂直指针归一化坐标 (-1 ~ 1) */
    pointerY?: number
  }>(),
  {
    pointerX: 0,
    pointerY: 0
  }
)

const emit = defineEmits<{
  (e: 'longitude-change', degrees: number): void
}>()

const stageRef = ref<HTMLElement>()
const canvasRef = ref<HTMLCanvasElement>()
const isDragging = ref(false)
const isReady = ref(false)
const webglAvailable = ref(true)

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let rafId: number | null = null
let resizeObserver: ResizeObserver | null = null
let intersectionObserver: IntersectionObserver | null = null
let isVisible = true

// 旋转动力学参数
let autoSpinAngle = 0.52
let dragOffsetAngle = 0
let dragOffsetTilt = 0
let spinVelocity = 0
let currentRotY = 0.52
let currentTiltX = 0.25
let prevPointerPropX = 0
let hasPrevPointerProp = false

let dragLastX = 0
let dragLastY = 0
let activePointerId: number | null = null

const disposables: Array<{ dispose: () => void }> = []

// ============================================================
// 1. 丰饶多彩生态行星着色器：深海蓝宝石 -> 冰川青海岸 -> 翡翠绿洲/雪峰 -> 流云投影 -> 虹彩极光大气边缘
// ============================================================
const planetVertexShader = /* glsl */ `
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
`

const planetFragmentShader = /* glsl */ `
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
`

// ============================================================
// 2. 无截断柔和大气体积光冕（外缘 100% 平滑衰减至 alpha=0，与页面同层融合）
// ============================================================
const atmosphereVertexShader = /* glsl */ `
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
`

const atmosphereFragmentShader = /* glsl */ `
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
`

// ============================================================
// 3. 晶莹虹彩冰晶行星环着色器（冰川青 · 薰衣草紫 · 珍珠银渐变）
// ============================================================
const ringVertexShader = /* glsl */ `
  varying vec2 vPos;
  varying vec3 vWorldPos;

  void main() {
    vPos = position.xy;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`

const ringFragmentShader = /* glsl */ `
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
`

function latLonToVec3(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  const phi = (90 - latDeg) * (Math.PI / 180)
  const theta = (lonDeg + 180) * (Math.PI / 180)
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  )
}

// 轻盈通透的球面经纬网格
function buildCelestialGrid(radius: number): THREE.Group {
  const group = new THREE.Group()

  const equatorMat = new THREE.LineBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.26
  })
  const gridMat = new THREE.LineBasicMaterial({
    color: 0xa5b4fc,
    transparent: true,
    opacity: 0.11
  })
  disposables.push(equatorMat, gridMat)

  const latitudes = [-55, -25, 0, 25, 55]
  latitudes.forEach(lat => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 96; i++) {
      pts.push(latLonToVec3(lat, (i / 96) * 360 - 180, radius))
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts)
    disposables.push(geo)
    group.add(new THREE.Line(geo, lat === 0 ? equatorMat : gridMat))
  })

  for (let lon = 0; lon < 180; lon += 30) {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2
      pts.push(
        new THREE.Vector3(
          radius * Math.sin(a) * Math.cos((lon * Math.PI) / 180),
          radius * Math.cos(a),
          radius * Math.sin(a) * Math.sin((lon * Math.PI) / 180)
        )
      )
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts)
    disposables.push(geo)
    group.add(new THREE.Line(geo, gridMat))
  }

  return group
}

// 球面繁星生态微光点阵（赋予星球表面丰富精致的数据生命感，告别荒芜）
function buildSurfaceShimmerPoints(radius: number): THREE.Points {
  const count = 420
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)

  const palette = [
    new THREE.Color(0x67e8f9), // 冰川青
    new THREE.Color(0xa5b4fc), // 薰衣草靛
    new THREE.Color(0x6ee7b7), // 极光翠绿
    new THREE.Color(0xf9a8d4), // 柔樱粉
    new THREE.Color(0xfde68a)  // 暖星金
  ]

  // 黄金螺旋均匀分布并适度聚拢于中低纬度活跃带
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count
    const y = (1 - 2 * t) * 0.86
    const rSlice = Math.sqrt(Math.max(0, 1 - y * y))
    const goldenAngle = i * 2.39996323
    const jitter = (Math.sin(i * 12.9898) * 0.5 + 0.5) * 0.14
    const finalR = radius * (1.006 + jitter * 0.004)

    positions[i * 3] = Math.cos(goldenAngle) * rSlice * finalR
    positions[i * 3 + 1] = y * finalR
    positions[i * 3 + 2] = Math.sin(goldenAngle) * rSlice * finalR

    const c = palette[i % palette.length]
    colors[i * 3] = c.r
    colors[i * 3 + 1] = c.g
    colors[i * 3 + 2] = c.b
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const mat = new THREE.PointsMaterial({
    size: 0.022,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    sizeAttenuation: true,
    depthWrite: false
  })
  disposables.push(geo, mat)
  return new THREE.Points(geo, mat)
}

interface SignalPulse {
  curve: THREE.QuadraticBezierCurve3
  mesh: THREE.Mesh
  speed: number
  offset: number
}

const signalPulses: SignalPulse[] = []
const beaconHalos: THREE.Mesh[] = []

// 多彩全球星轨枢纽与渐变光子拱形航线
function buildOrbitalConstellation(radius: number): THREE.Group {
  const group = new THREE.Group()

  const nodes: Array<{ lat: number; lon: number; color: number }> = [
    { lat: 35.6, lon: 139.7, color: 0x38bdf8 },  // 东京 · 天青
    { lat: 22.3, lon: 114.2, color: 0x818cf8 },  // 香港 · 靛紫
    { lat: 1.3, lon: 103.8, color: 0x34d399 },   // 新加坡 · 翡翠
    { lat: 37.5, lon: 127.0, color: 0x67e8f9 },  // 首尔 · 冰蓝
    { lat: 25.0, lon: 121.5, color: 0xc084fc },  // 台北 · 紫晶
    { lat: 51.5, lon: -0.1, color: 0x38bdf8 },   // 伦敦 · 天青
    { lat: 50.1, lon: 8.6, color: 0x818cf8 },    // 法兰克福 · 靛紫
    { lat: 37.7, lon: -122.4, color: 0xf472b6 }, // 旧金山 · 霓虹粉
    { lat: 34.0, lon: -118.2, color: 0xfbbf24 }, // 洛杉矶 · 琥珀金
    { lat: 40.7, lon: -74.0, color: 0x38bdf8 },  // 纽约 · 天青
    { lat: -33.8, lon: 151.2, color: 0x34d399 }, // 悉尼 · 翡翠
    { lat: 25.2, lon: 55.3, color: 0xfbbf24 },   // 迪拜 · 琥珀
    { lat: -23.5, lon: -46.6, color: 0xc084fc }, // 圣保罗 · 紫晶
    { lat: 48.8, lon: 2.3, color: 0x67e8f9 },    // 巴黎 · 冰蓝
    { lat: 13.7, lon: 100.5, color: 0xf472b6 },  // 曼谷 · 柔粉
    { lat: 43.6, lon: -79.3, color: 0x34d399 }   // 多伦多 · 翡翠
  ]

  const coreGeo = new THREE.SphereGeometry(0.022, 12, 12)
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff })
  const haloGeo = new THREE.RingGeometry(0.030, 0.054, 24)
  disposables.push(coreGeo, coreMat, haloGeo)

  const nodeVectors = nodes.map(node => {
    const pos = latLonToVec3(node.lat, node.lon, radius * 1.008)
    const dot = new THREE.Mesh(coreGeo, coreMat)
    dot.position.copy(pos)
    group.add(dot)

    const haloMat = new THREE.MeshBasicMaterial({
      color: node.color,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false
    })
    disposables.push(haloMat)

    const halo = new THREE.Mesh(haloGeo, haloMat)
    halo.position.copy(pos.clone().multiplyScalar(1.003))
    halo.lookAt(pos.clone().multiplyScalar(2))
    group.add(halo)
    beaconHalos.push(halo)

    return { pos, color: new THREE.Color(node.color) }
  })

  const connections: Array<[number, number]> = [
    [1, 0], [1, 2], [0, 7], [2, 11], [11, 6],
    [6, 5], [5, 9], [9, 7], [7, 8], [2, 10],
    [3, 0], [6, 13], [9, 12], [1, 14], [9, 15], [4, 0]
  ]

  const pulseGeo = new THREE.SphereGeometry(0.018, 10, 10)
  disposables.push(pulseGeo)

  connections.forEach(([aIdx, bIdx], idx) => {
    const nodeA = nodeVectors[aIdx]
    const nodeB = nodeVectors[bIdx]
    const dist = nodeA.pos.distanceTo(nodeB.pos)
    const mid = nodeA.pos
      .clone()
      .add(nodeB.pos)
      .multiplyScalar(0.5)
      .normalize()
      .multiplyScalar(radius + dist * 0.27)

    const curve = new THREE.QuadraticBezierCurve3(nodeA.pos, mid, nodeB.pos)
    const curvePts = curve.getPoints(48)

    // 顶点双色渐变飞线（从起点色彩平滑过渡至终点色彩）
    const lineColors = new Float32Array(curvePts.length * 3)
    for (let i = 0; i < curvePts.length; i++) {
      const c = nodeA.color.clone().lerp(nodeB.color, i / (curvePts.length - 1))
      lineColors[i * 3] = c.r
      lineColors[i * 3 + 1] = c.g
      lineColors[i * 3 + 2] = c.b
    }

    const arcGeo = new THREE.BufferGeometry().setFromPoints(curvePts)
    arcGeo.setAttribute('color', new THREE.BufferAttribute(lineColors, 3))
    const arcMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.56
    })
    disposables.push(arcGeo, arcMat)
    group.add(new THREE.Line(arcGeo, arcMat))

    const pulseMat = new THREE.MeshBasicMaterial({
      color: nodeA.color.clone().lerp(new THREE.Color(0xffffff), 0.55),
      transparent: true,
      opacity: 0.96
    })
    disposables.push(pulseMat)
    const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat)
    group.add(pulseMesh)

    signalPulses.push({
      curve,
      mesh: pulseMesh,
      speed: 0.24 + (idx % 5) * 0.045,
      offset: (idx * 0.17) % 1
    })
  })

  return group
}

function initThreeScene() {
  const stage = stageRef.value
  const canvas = canvasRef.value
  if (!stage || !canvas) return

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    })
  } catch {
    webglAvailable.value = false
    isReady.value = true
    return
  }

  const width = Math.max(stage.clientWidth, 320)
  const height = Math.max(stage.clientHeight, 320)

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(width, height, false)
  renderer.setClearColor(0x000000, 0)

  scene = new THREE.Scene()
  // 留足宽裕视锥体余量（z=8.45, fov=32° -> 半视口 >= 2.42，而最外层伴星轨道仅 2.02，任何角度旋转都 0 截断！）
  camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 60)
  camera.position.set(0, 0.1, 8.45)
  camera.lookAt(0, 0, 0)

  const sunDirection = new THREE.Vector3(-1.3, 1.05, 1.55).normalize()

  const systemTiltGroup = new THREE.Group()
  systemTiltGroup.rotation.z = THREE.MathUtils.degToRad(-16)
  systemTiltGroup.rotation.x = THREE.MathUtils.degToRad(15)
  scene.add(systemTiltGroup)

  const planetSpinGroup = new THREE.Group()
  systemTiltGroup.add(planetSpinGroup)

  // 1. 丰饶多彩行星主体
  const planetRadius = 1.06
  const planetGeo = new THREE.SphereGeometry(planetRadius, 96, 96)
  const planetUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: sunDirection },
    uEyePos: { value: camera.position }
  }
  const planetMat = new THREE.ShaderMaterial({
    vertexShader: planetVertexShader,
    fragmentShader: planetFragmentShader,
    uniforms: planetUniforms
  })
  disposables.push(planetGeo, planetMat)
  const planetMesh = new THREE.Mesh(planetGeo, planetMat)
  planetMesh.renderOrder = 1
  planetSpinGroup.add(planetMesh)

  // 2. 柔光无截断大气极光冕
  const atmosGeo = new THREE.SphereGeometry(planetRadius * 1.15, 64, 64)
  const atmosMat = new THREE.ShaderMaterial({
    vertexShader: atmosphereVertexShader,
    fragmentShader: atmosphereFragmentShader,
    uniforms: { uSunDir: { value: sunDirection } },
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false
  })
  disposables.push(atmosGeo, atmosMat)
  const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat)
  atmosMesh.renderOrder = 2
  systemTiltGroup.add(atmosMesh)

  // 3. 经纬网格 + 表面微光生态星点 + 全球多彩飞线星座
  planetSpinGroup.add(buildCelestialGrid(planetRadius * 1.004))
  planetSpinGroup.add(buildSurfaceShimmerPoints(planetRadius))
  planetSpinGroup.add(buildOrbitalConstellation(planetRadius))

  // 4. 虹彩冰晶行星环（完全容纳在视锥安全区内，绝无边缘裁切）
  const ringInner = planetRadius * 1.28
  const ringOuter = planetRadius * 1.84
  const ringGeo = new THREE.RingGeometry(ringInner, ringOuter, 160, 4)
  const ringMat = new THREE.ShaderMaterial({
    vertexShader: ringVertexShader,
    fragmentShader: ringFragmentShader,
    uniforms: {
      uInnerRadius: { value: ringInner },
      uOuterRadius: { value: ringOuter },
      uSunDir: { value: sunDirection }
    },
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false
  })
  disposables.push(ringGeo, ringMat)
  const ringMesh = new THREE.Mesh(ringGeo, ringMat)
  ringMesh.rotation.x = Math.PI / 2
  ringMesh.renderOrder = 3
  systemTiltGroup.add(ringMesh)

  // 5. 多彩星环微晶粒子云
  const dustCount = 220
  const dustPositions = new Float32Array(dustCount * 3)
  const dustColors = new Float32Array(dustCount * 3)
  const dustPalette = [
    new THREE.Color(0x38bdf8),
    new THREE.Color(0x818cf8),
    new THREE.Color(0xc084fc),
    new THREE.Color(0x34d399),
    new THREE.Color(0xf472b6)
  ]
  for (let i = 0; i < dustCount; i++) {
    const angle = Math.random() * Math.PI * 2
    const r = ringInner * 0.95 + Math.random() * (ringOuter - ringInner) * 1.15
    const ySpread = (Math.random() - 0.5) * 0.12
    dustPositions[i * 3] = Math.cos(angle) * r
    dustPositions[i * 3 + 1] = ySpread
    dustPositions[i * 3 + 2] = Math.sin(angle) * r

    const col = dustPalette[i % dustPalette.length]
    dustColors[i * 3] = col.r
    dustColors[i * 3 + 1] = col.g
    dustColors[i * 3 + 2] = col.b
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3))
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustColors, 3))
  const dustMat = new THREE.PointsMaterial({
    size: 0.028,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    sizeAttenuation: true,
    depthWrite: false
  })
  disposables.push(dustGeo, dustMat)
  const dustPoints = new THREE.Points(dustGeo, dustMat)
  systemTiltGroup.add(dustPoints)

  // 6. 双伴星轨道系统（冰青内伴星 + 薰衣草银第七主伴星，均严格处于视锥安全半径内）
  const moonOrbitGroup = new THREE.Group()
  moonOrbitGroup.rotation.x = THREE.MathUtils.degToRad(-9)
  moonOrbitGroup.rotation.z = THREE.MathUtils.degToRad(7)
  systemTiltGroup.add(moonOrbitGroup)

  const moonOrbitRadius = planetRadius * 1.94
  const orbitPts: THREE.Vector3[] = []
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2
    orbitPts.push(new THREE.Vector3(Math.cos(a) * moonOrbitRadius, 0, Math.sin(a) * moonOrbitRadius))
  }
  const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPts)
  const orbitMat = new THREE.LineBasicMaterial({
    color: 0x818cf8,
    transparent: true,
    opacity: 0.18
  })
  disposables.push(orbitGeo, orbitMat)
  moonOrbitGroup.add(new THREE.Line(orbitGeo, orbitMat))

  const createMoonMesh = (radius: number, tintHex: THREE.Vector3) => {
    const geo = new THREE.SphereGeometry(radius, 32, 32)
    const mat = new THREE.ShaderMaterial({
      vertexShader: planetVertexShader,
      fragmentShader: /* glsl */ `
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
      `,
      uniforms: {
        uSunDir: { value: sunDirection },
        uTint: { value: tintHex }
      }
    })
    disposables.push(geo, mat)
    return new THREE.Mesh(geo, mat)
  }

  const primaryMoon = createMoonMesh(0.064, new THREE.Vector3(0.84, 0.86, 0.98))
  moonOrbitGroup.add(primaryMoon)

  const innerMoonlet = createMoonMesh(0.038, new THREE.Vector3(0.56, 0.90, 0.99))
  systemTiltGroup.add(innerMoonlet)

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  let lastTime = performance.now()
  let frameCounter = 0

  const animate = (now: number) => {
    rafId = requestAnimationFrame(animate)
    if (!isVisible || !renderer || !scene || !camera) return

    const dt = Math.min((now - lastTime) / 1000, 0.05)
    lastTime = now
    const elapsed = now * 0.001

    planetUniforms.uTime.value = elapsed

    // 鼠标左右移动速度脉冲 + 平滑阻尼
    if (hasPrevPointerProp) {
      const pointerDelta = props.pointerX - prevPointerPropX
      if (Math.abs(pointerDelta) > 0.0001) {
        spinVelocity += pointerDelta * 0.44
      }
    }
    prevPointerPropX = props.pointerX
    hasPrevPointerProp = true

    spinVelocity *= 0.93
    if (Math.abs(spinVelocity) < 0.00005) spinVelocity = 0
    dragOffsetAngle += spinVelocity

    if (!prefersReducedMotion && !isDragging.value) {
      autoSpinAngle += dt * 0.14
    }

    const targetRotY = autoSpinAngle + props.pointerX * 1.48 + dragOffsetAngle
    const targetTiltX =
      THREE.MathUtils.degToRad(15) +
      THREE.MathUtils.clamp(props.pointerY * 0.22 + dragOffsetTilt, -0.32, 0.36)

    currentRotY += (targetRotY - currentRotY) * 0.085
    currentTiltX += (targetTiltX - currentTiltX) * 0.075

    planetSpinGroup.rotation.y = currentRotY
    systemTiltGroup.rotation.x = currentTiltX
    systemTiltGroup.rotation.y = props.pointerX * 0.15

    // 环带晶尘与双伴星巡航
    dustPoints.rotation.y = elapsed * 0.05 + currentRotY * 0.2
    const moonAngle = elapsed * 0.28 + 0.8
    primaryMoon.position.set(
      Math.cos(moonAngle) * moonOrbitRadius,
      Math.sin(moonAngle * 2.0) * 0.035,
      Math.sin(moonAngle) * moonOrbitRadius
    )
    const innerAngle = -elapsed * 0.46 + 2.4
    const innerR = planetRadius * 1.56
    innerMoonlet.position.set(
      Math.cos(innerAngle) * innerR,
      0.03,
      Math.sin(innerAngle) * innerR
    )

    for (let i = 0; i < signalPulses.length; i++) {
      const item = signalPulses[i]
      const progress = (elapsed * item.speed + item.offset) % 1
      item.curve.getPoint(progress, item.mesh.position)
      const fade = Math.sin(progress * Math.PI)
      item.mesh.scale.setScalar(0.6 + fade * 0.85)
    }

    for (let i = 0; i < beaconHalos.length; i++) {
      const halo = beaconHalos[i]
      const wave = 0.84 + 0.30 * Math.sin(elapsed * 2.5 + i * 0.8)
      halo.scale.setScalar(wave)
    }

    frameCounter++
    if (frameCounter % 4 === 0) {
      const normalizedDeg = (((THREE.MathUtils.radToDeg(currentRotY) % 360) + 540) % 360) - 180
      emit('longitude-change', Math.round(normalizedDeg))
    }

    renderer.render(scene, camera)
  }

  isReady.value = true
  rafId = requestAnimationFrame(animate)

  resizeObserver = new ResizeObserver(entries => {
    const entry = entries[0]
    if (!entry || !renderer || !camera) return
    const w = Math.max(entry.contentRect.width, 200)
    const h = Math.max(entry.contentRect.height, 200)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // 窄屏自动微调相机距离，确保星环左右永远不触碰画布边缘
    camera.position.z = w < h ? 8.45 / Math.max(w / h, 0.72) : 8.45
    camera.updateProjectionMatrix()
  })
  resizeObserver.observe(stage)

  intersectionObserver = new IntersectionObserver(
    entries => {
      if (entries[0]) {
        isVisible = entries[0].isIntersecting
      }
    },
    { threshold: 0.02 }
  )
  intersectionObserver.observe(stage)
}

function onPointerDown(event: PointerEvent) {
  isDragging.value = true
  activePointerId = event.pointerId
  dragLastX = event.clientX
  dragLastY = event.clientY
  stageRef.value?.setPointerCapture?.(event.pointerId)

  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)
}

function onPointerMove(event: PointerEvent) {
  if (!isDragging.value || (activePointerId !== null && event.pointerId !== activePointerId)) return
  const dx = event.clientX - dragLastX
  const dy = event.clientY - dragLastY
  dragLastX = event.clientX
  dragLastY = event.clientY

  dragOffsetAngle += dx * 0.0078
  spinVelocity = dx * 0.0034
  dragOffsetTilt = THREE.MathUtils.clamp(dragOffsetTilt + dy * 0.003, -0.25, 0.25)
}

function onPointerUp(event: PointerEvent) {
  if (activePointerId !== null && event.pointerId === activePointerId) {
    stageRef.value?.releasePointerCapture?.(event.pointerId)
  }
  isDragging.value = false
  activePointerId = null
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerUp)
}

onMounted(() => {
  initThreeScene()
})

onUnmounted(() => {
  if (rafId !== null) cancelAnimationFrame(rafId)
  resizeObserver?.disconnect()
  intersectionObserver?.disconnect()
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerUp)

  signalPulses.length = 0
  beaconHalos.length = 0

  disposables.forEach(item => item.dispose())
  disposables.length = 0

  renderer?.dispose()
  renderer = null
  scene = null
  camera = null
})
</script>

<style scoped>
.planet-3d-stage {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: visible;
  cursor: grab;
  user-select: none;
  touch-action: pan-y;
  opacity: 0;
  transform: scale(0.96);
  transition: opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1), transform 1.1s cubic-bezier(0.22, 1, 0.36, 1);
}

.planet-3d-stage.is-ready {
  opacity: 1;
  transform: scale(1);
}

.planet-3d-stage.is-dragging {
  cursor: grabbing;
}

/* 柔和多彩极光背光晕染，中心向四周平滑过渡为 0，与淡灰页面完全融为同一图层 */
.planet-ambient-bloom {
  position: absolute;
  inset: 14%;
  border-radius: 50%;
  background:
    radial-gradient(circle at 44% 42%, rgba(56, 189, 248, 0.16) 0%, rgba(99, 102, 241, 0.13) 34%, rgba(168, 85, 247, 0.07) 56%, transparent 74%);
  filter: blur(36px);
  pointer-events: none;
  z-index: 0;
}

/* 画布外圈再叠加一层极宽径向羽化遮罩，双重保证绝对不存在矩形边框感 */
.planet-canvas {
  position: relative;
  z-index: 2;
  width: 100% !important;
  height: 100% !important;
  display: block;
  -webkit-mask-image: radial-gradient(closest-side, #000 84%, rgba(0, 0, 0, 0.6) 93%, transparent 100%);
  mask-image: radial-gradient(closest-side, #000 84%, rgba(0, 0, 0, 0.6) 93%, transparent 100%);
}

/* 球体下方自然散射在淡灰地面上的冷靛青环境投影 */
.planet-ground-glow {
  position: absolute;
  bottom: 10%;
  left: 50%;
  width: 38%;
  height: 30px;
  transform: translateX(-50%);
  border-radius: 50%;
  background: radial-gradient(ellipse at center, rgba(79, 70, 229, 0.18) 0%, rgba(14, 165, 233, 0.06) 56%, transparent 80%);
  filter: blur(16px);
  pointer-events: none;
  z-index: 1;
}

/* 无 WebGL 降级多彩立体球体 */
.planet-fallback {
  position: relative;
  z-index: 2;
  width: 48%;
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fallback-sphere {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background:
    radial-gradient(circle at 32% 28%, #67e8f9 0%, #3b82f6 34%, #4f46e5 68%, #1e1b4b 100%);
  box-shadow:
    inset -24px -24px 48px rgba(15, 23, 42, 0.55),
    inset 12px 12px 28px rgba(255, 255, 255, 0.5),
    0 28px 60px rgba(79, 70, 229, 0.22);
}

.fallback-ring {
  position: absolute;
  width: 162%;
  height: 40%;
  border-radius: 50%;
  border: 9px solid rgba(125, 211, 252, 0.52);
  transform: rotate(-16deg);
  pointer-events: none;
}
</style>
