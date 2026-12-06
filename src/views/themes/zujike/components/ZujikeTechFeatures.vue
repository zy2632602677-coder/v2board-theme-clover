<!-- Zujike主题 - 技术优势区域组件 -->
<template>
  <article class="zujike-tech-features step-2">
    <div class="content">
      <h3 class="ui-h ui-h-1">{{ tString('zujike.techFeatures.title') }}</h3>
      <ul>
        <li class="feature-1">
          <div class="icon">
            <i></i>
            <big>1</big>
            <cite>Second</cite>
          </div>
          <h4>{{ tString('zujike.techFeatures.items.monitoring.title') }}</h4>
          <p>{{ tString('zujike.techFeatures.items.monitoring.description') }}</p>
        </li>

        <li class="feature-2">
          <div class="icon">
            <i></i>
            <big>1</big>
            <cite>Minute</cite>
          </div>
          <h4>{{ tString('zujike.techFeatures.items.quickStart.title') }}</h4>
          <p>{{ tString('zujike.techFeatures.items.quickStart.description') }}</p>
        </li>

        <li class="feature-3">
          <div class="icon">
            <i></i>
            <big>1</big>
            <cite>Hour</cite>
          </div>
          <h4>{{ tString('zujike.techFeatures.items.billing.title') }}</h4>
          <p>{{ tString('zujike.techFeatures.items.billing.description') }}</p>
        </li>

        <li class="feature-4">
          <div class="icon">
            <i></i>
            <big>1000</big>
            <cite>Mbps</cite>
          </div>
          <h4>{{ tString('zujike.techFeatures.items.network.title') }}</h4>
          <p>{{ tString('zujike.techFeatures.items.network.description') }}</p>
        </li>

        <li class="feature-5">
          <div class="icon">
            <i></i>
            <big></big>
            <cite>SmartQuota</cite>
          </div>
          <h4>{{ tString('zujike.techFeatures.items.quota.title') }}</h4>
          <p>{{ tString('zujike.techFeatures.items.quota.description') }}</p>
        </li>

        <li class="feature-6">
          <div class="icon">
            <i></i>
            <cite>API</cite>
          </div>
          <h4>{{ tString('zujike.techFeatures.items.api.title') }}</h4>
          <p>{{ tString('zujike.techFeatures.items.api.description') }}</p>
        </li>
      </ul>
    </div>
    <i class="after"></i>
  </article>
</template>

<script setup lang="ts">
// {{ AURA-X: Add - Zujike主题多语言支持. Confirmed via zhi___(ID:1737033400). }}
import { useGlobalI18n } from '@/i18n'

// 多语言支持
const { tString } = useGlobalI18n()
</script>

<style scoped>
.zujike-tech-features {
  background: #fbf7f2;
  color: #222;
  position: relative;
  z-index: 2;
  padding: 56px 24px 96px;
  perspective: 1000px;
  transform-style: preserve-3d;
}

.zujike-tech-features * {
  transform-style: preserve-3d;
}

.ui-h-1 {
  position: relative;
  margin: 0 auto 48px;
}

.ui-h {
  text-align: center;
  font-size: 56px;
  line-height: 70px;
  font-weight: 600;
  letter-spacing: -0.03em;
  color: #1c1b19;
}

.content {
  position: relative;
  z-index: 2;
  transform: none;
  opacity: 1;
  transition: opacity 0.3s ease, transform 0.3s ease;
}

ul {
  max-width: 1270px;
  margin: 0 auto;
  font-weight: 200;
  font-size: 0;
  text-align: center;
  list-style-type: none;
  padding: 0;
}

ul li {
  font-size: 21px;
  display: inline-block;
  vertical-align: top;
  padding: 1em 0;
  margin: 1em;
  width: 370px;
  transition: transform 1s ease;
}

ul li .icon {
  font-size: 40px;
  line-height: 80px;
}

ul li .icon i {
  display: inline-block;
  vertical-align: top;
  width: 80px;
  height: 80px;
  margin-left: -10px;
  margin-right: 10px;
  background-size: 80px 80px;
}

ul li .icon big {
  display: inline-block;
  font-size: 52px;
  font-weight: 500;
  margin-right: 0.1em;
}

ul li .icon cite {
  display: inline-block;
  font-size: 32px;
  font-style: normal;
  font-weight: 500;
}

ul li h4 {
  font-size: 28px;
  line-height: 40px;
  padding-bottom: 6px;
  font-weight: 600;
  color: #1c1b19;
  margin: 0;
}

ul li p {
  font-size: 18px;
  font-weight: 400;
  color: #6f6a63;
  margin: 0;
}

/* 特色图标背景 */
ul li.feature-1 .icon i {
  background-image: url('../assets/zujike/icons/1.svg');
}

ul li.feature-2 .icon i {
  background-image: url('../assets/zujike/icons/2.svg');
}

ul li.feature-3 .icon i {
  background-image: url('../assets/zujike/icons/3.svg');
}

ul li.feature-4 .icon i {
  background-image: url('../assets/zujike/icons/4.svg');
}

ul li.feature-4 .icon big {
  margin-right: 0.2em;
}

ul li.feature-5 .icon i {
  background-image: url('../assets/zujike/icons/5.svg');
}

ul li.feature-6 .icon i {
  background-image: url('../assets/zujike/icons/6.svg');
}

/* 底部装饰 */
.after {
  content: '';
  position: absolute;
  top: 100%;
  z-index: 0;
  left: 50%;
  width: 4000px;
  height: 693px;
  margin-left: -2000px;
  background: #fbf7f2;
  margin-top: -350px;
  transform: rotateZ(10deg);
  transition: transform 0.3s ease;
  pointer-events: none;
}
</style>
