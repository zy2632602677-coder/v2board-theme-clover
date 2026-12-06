<!-- 七号星球：简笔星球。外层仍走原有飞入 / 漂浮，这里只负责线条绘制。 -->
<template>
  <svg class="planet-sketch" viewBox="0 0 500 720" fill="none" aria-hidden="true">
    <ellipse
      class="orbit"
      :mask="`url(#${uid}-outside)`"
      cx="250"
      cy="348"
      rx="220"
      ry="84"
      transform="rotate(-21 250 348)"
    />

    <g class="stars">
      <circle cx="62" cy="128" r="1.6" />
      <circle cx="442" cy="104" r="1.2" />
      <circle cx="420" cy="552" r="1.5" />
      <circle cx="88" cy="524" r="1.1" />
      <circle cx="368" cy="78" r="1" />
    </g>

    <ellipse
      class="draw ring"
      :mask="`url(#${uid}-ring)`"
      cx="250"
      cy="356"
      rx="172"
      ry="46"
      transform="rotate(-21 250 356)"
      pathLength="1"
    />

    <circle class="draw body" cx="250" cy="340" r="116" pathLength="1" />
    <ellipse class="draw lat" cx="250" cy="340" rx="116" ry="36" pathLength="1" />
    <path class="draw lat" d="M150 304c30-18 64-28 100-28s70 10 100 28" pathLength="1" />
    <path class="draw lat" d="M158 382c28 16 58 24 92 24s64-8 92-24" pathLength="1" />
    <ellipse class="draw mer" cx="250" cy="340" rx="40" ry="116" pathLength="1" />
    <path class="draw limb" d="M176 286c-22 32-22 78 0 112" pathLength="1" />
    <circle class="draw moon" cx="408" cy="226" r="12" pathLength="1" />

    <defs>
      <mask :id="`${uid}-outside`" maskUnits="userSpaceOnUse">
        <rect width="500" height="720" fill="white" />
        <circle cx="250" cy="340" r="118" fill="black" />
      </mask>
      <mask :id="`${uid}-ring`" maskUnits="userSpaceOnUse">
        <rect width="500" height="720" fill="white" />
        <circle cx="250" cy="340" r="117" fill="black" />
        <polygon points="0,390 500,360 500,720 0,720" fill="white" />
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
.orbit {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.body,
.lat,
.mer {
  stroke: #1c1b19;
  stroke-width: 1.7;
}

.limb {
  stroke: #8a847b;
  stroke-width: 1.3;
}

.ring {
  stroke: #8d7355;
  stroke-width: 1.7;
}

.moon {
  stroke: #c4a574;
  stroke-width: 1.7;
}

.orbit {
  stroke: rgba(28, 27, 25, 0.28);
  stroke-width: 1.1;
  stroke-dasharray: 4 9;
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

.draw {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: planet-draw 1.25s cubic-bezier(0.45, 0, 0.2, 1) forwards;
}

.body { animation-delay: 0.08s; }
.ring { animation-delay: 0.22s; }
.lat { animation-delay: 0.42s; }
.mer { animation-delay: 0.58s; }
.limb { animation-delay: 0.7s; }
.moon { animation-delay: 0.86s; }

@keyframes planet-draw {
  to { stroke-dashoffset: 0; }
}

@keyframes orbit-in {
  to { opacity: 1; }
}

@keyframes star-in {
  to { opacity: 0.4; }
}

@keyframes orbit-drift {
  to { stroke-dashoffset: -260; }
}

@media (prefers-reduced-motion: reduce) {
  .draw {
    animation: none;
    stroke-dashoffset: 0;
  }

  .orbit,
  .stars circle {
    animation: none;
    opacity: 1;
  }
}
</style>
