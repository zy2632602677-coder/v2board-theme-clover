<template>
  <div v-if="visible" class="perm-banner" role="region" aria-label="永久入口提示">
    <div class="perm-banner-track" @click="copyUrl" title="点击复制永久入口">
      <div class="perm-banner-marquee">
        <span class="perm-banner-item">
          <span class="perm-pill">永久入口</span>
          <span class="perm-text">{{ entry.bannerText }}</span>
          <strong class="perm-domain">{{ entry.domain }}</strong>
          <span class="perm-copy-hint">{{ copied ? '已复制 ✓' : '点击复制' }}</span>
        </span>
        <span class="perm-banner-item" aria-hidden="true">
          <span class="perm-pill">永久入口</span>
          <span class="perm-text">{{ entry.bannerText }}</span>
          <strong class="perm-domain">{{ entry.domain }}</strong>
          <span class="perm-copy-hint">{{ copied ? '已复制 ✓' : '点击复制' }}</span>
        </span>
      </div>
    </div>
    <button
      type="button"
      class="perm-close"
      aria-label="关闭提示横幅"
      @click.stop="dismiss"
    >
      ×
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { getPermanentEntryConfig } from '@/utils/configLoader'

const STORAGE_KEY = 'clover_perm_banner_dismissed'
const dismissed = ref(typeof sessionStorage !== 'undefined' && sessionStorage.getItem(STORAGE_KEY) === '1')
const copied = ref(false)

const entry = computed(() => getPermanentEntryConfig())
const visible = computed(() => entry.value.bannerEnabled && !dismissed.value)

async function copyUrl() {
  try {
    await navigator.clipboard.writeText(entry.value.url)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    // ignore clipboard errors
  }
}

function dismiss() {
  dismissed.value = true
  try {
    sessionStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // ignore
  }
}
</script>

<style scoped>
.perm-banner {
  position: relative;
  z-index: 30;
  display: flex;
  align-items: center;
  height: 36px;
  padding: 0 38px 0 12px;
  background: linear-gradient(90deg, rgba(16, 185, 129, 0.12), rgba(14, 165, 233, 0.12), rgba(16, 185, 129, 0.12));
  border-bottom: 1px solid rgba(16, 185, 129, 0.22);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  font-size: 12.5px;
  color: #0f172a;
  overflow: hidden;
}

.perm-banner-track {
  flex: 1;
  overflow: hidden;
  cursor: pointer;
  white-space: nowrap;
}

.perm-banner-marquee {
  display: inline-flex;
  align-items: center;
  width: max-content;
  animation: perm-marquee 26s linear infinite;
}

.perm-banner-track:hover .perm-banner-marquee {
  animation-play-state: paused;
}

.perm-banner-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding-right: 56px;
}

.perm-pill {
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 999px;
  background: linear-gradient(135deg, #10b981, #0ea5e9);
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.5;
}

.perm-domain {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: #047857;
  font-weight: 700;
}

.perm-copy-hint {
  font-size: 11px;
  color: #0284c7;
  background: rgba(14, 165, 233, 0.1);
  padding: 1px 7px;
  border-radius: 6px;
}

.perm-close {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  background: rgba(15, 23, 42, 0.08);
  color: #475569;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s ease;
}

.perm-close:hover {
  background: rgba(15, 23, 42, 0.16);
}

@keyframes perm-marquee {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}
</style>
