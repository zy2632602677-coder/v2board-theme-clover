<!-- 七号星球：简笔星球。外层仍走原有呼吸，这里只负责线条绘制。 -->
<template>
  <svg class="planet-sketch" viewBox="0 0 1000 1000" fill="none" aria-hidden="true">
    <ellipse
      class="orbit"
      :mask="`url(#${uid}-outside)`"
      cx="500"
      cy="500"
      rx="690"
      ry="260"
      transform="rotate(-14 500 500)"
    />

    <g class="stars">
      <circle cx="110" cy="150" r="3" />
      <circle cx="870" cy="90" r="2.5" />
      <circle cx="930" cy="780" r="2.5" />
      <circle cx="80" cy="690" r="2" />
      <circle cx="620" cy="50" r="2" />
    </g>

    <ellipse
      class="draw ring"
      :mask="`url(#${uid}-ring)`"
      cx="500"
      cy="500"
      rx="560"
      ry="150"
      transform="rotate(-14 500 500)"
      pathLength="1"
    />

    <circle class="draw body" cx="500" cy="500" r="430" pathLength="1" />

    <g class="grid" :mask="`url(#${uid}-fade)`">
      <ellipse class="grid-line lat-main" cx="500" cy="500" rx="430" ry="130" />
      <path class="grid-line lat-arc" d="M105 330 C 300 220 700 220 895 330" />
      <path class="grid-line lat-arc" d="M114 690 C 300 790 700 790 886 690" />
      <ellipse class="grid-line mer" cx="500" cy="500" rx="150" ry="430" />
      <path class="limb" d="M196 196 C 90 300 90 700 196 804" />
    </g>

    <circle class="draw moon" cx="885" cy="205" r="18" pathLength="1" />

    <defs>
      <mask :id="`${uid}-outside`" maskUnits="userSpaceOnUse">
        <rect width="1000" height="1000" fill="white" />
        <circle cx="500" cy="500" r="432" fill="black" />
      </mask>
      <mask :id="`${uid}-ring`" maskUnits="userSpaceOnUse">
        <rect width="1000" height="1000" fill="white" />
        <circle cx="500" cy="500" r="431" fill="black" />
        <polygon points="0,560 1000,520 1000,1000 0,1000" fill="white" />
      </mask>
      <radialGradient :id="`${uid}-fadegrad`" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="black" />
        <stop offset="42%" stop-color="black" />
        <stop offset="68%" stop-color="#8c8c8c" />
        <stop offset="100%" stop-color="white" />
      </radialGradient>
      <mask :id="`${uid}-fade`" maskUnits="userSpaceOnUse">
        <rect width="1000" height="1000" :fill="`url(#${uid}-fadegrad)`" />
      </mask>
    </defs>
  </svg>
</template>

<script setup lang="ts">
const uid = `planet-${Math.random().toString(36).slice(2, 8)}`
</script>

<style scoped>
.planet-sketch {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.draw,
.orbit,
.grid-line,
.limb {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* 实线：外轮廓与光环 */
.draw {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: planet-draw 1.25s cubic-bezier(0.45, 0, 0.2, 1) forwards;
}

.body {
  stroke: #1c1b19;
  stroke-width: 2;
  animation-delay: 0.08s;
}

.ring {
  stroke: #8d7355;
  stroke-width: 2;
  animation-delay: 0.22s;
}

.moon {
  stroke: #c4a574;
  stroke-width: 2;
  animation-delay: 0.92s;
}

/* 虚线：经纬线，只暗示球面曲率 */
.grid-line {
  stroke: #1c1b19;
  stroke-width: 1.5;
  stroke-dasharray: 6 14;
  opacity: 0;
  animation: grid-in 1.1s ease forwards;
}

.lat-main { animation-delay: 0.4s; }
.lat-arc:nth-of-type(1) { animation-delay: 0.55s; }
.lat-arc:nth-of-type(2) { animation-delay: 0.7s; }
.mer { animation-delay: 0.85s; }

.limb {
  stroke: #8a847b;
  stroke-width: 1.3;
  stroke-dasharray: 4 10;
  opacity: 0;
  animation: limb-in 1.1s ease 1s forwards;
}

.orbit {
  stroke: rgba(28, 27, 25, 0.26);
  stroke-width: 1.2;
  stroke-dasharray: 6 16;
  opacity: 0;
  animation: orbit-in 1.1s ease 0.15s forwards, orbit-drift 28s linear infinite;
}

.stars circle {
  fill: #1c1b19;
  opacity: 0;
  animation: star-in 1.2s ease 0.4s forwards;
}

.stars circle:nth-child(2) { animation-delay: 0.55s; }
.stars circle:nth-child(3) { animation-delay: 0.7s; }
.stars circle:nth-child(4) { animation-delay: 0.85s; }
.stars circle:nth-child(5) { animation-delay: 1s; }

@keyframes planet-draw {
  to { stroke-dashoffset: 0; }
}

@keyframes grid-in {
  to { opacity: 0.5; }
}

@keyframes limb-in {
  to { opacity: 0.6; }
}

@keyframes orbit-in {
  to { opacity: 1; }
}

@keyframes star-in {
  to { opacity: 0.4; }
}

@keyframes orbit-drift {
  to { stroke-dashoffset: -440; }
}

@media (prefers-reduced-motion: reduce) {
  .draw {
    animation: none;
    stroke-dashoffset: 0;
  }

  .orbit,
  .stars circle,
  .grid-line,
  .limb {
    animation: none;
    opacity: 1;
  }

  .grid-line { opacity: 0.5; }
  .limb { opacity: 0.6; }
}
</style>
