<template>
  <div v-if="visible" class="perm-banner" role="region" aria-label="永久入口提示">
    <div class="perm-banner-track" @click="copyUrl" title="点击复制永久入口">
      <div class="perm-banner-marquee">
        <span class="perm-banner-item">
          <span class="perm-pill">官方门户</span>
          <span class="perm-text">{{ entry.bannerText }}</span>
          <strong class="perm-domain">{{ entry.domain }}</strong>
          <span class="perm-copy-hint">{{ copied ? '已复制 ✓' : '点击复制' }}</span>
        </span>
        <span class="perm-banner-item" aria-hidden="true">
          <span class="perm-pill">官方门户</span>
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
import { copyText } from '@/utils/clipboard'

const emit = defineEmits<{
  (e: 'dismiss'): void
}>()

const STORAGE_KEY = 'clover_perm_banner_dismissed'
const dismissed = ref(typeof sessionStorage !== 'undefined' && sessionStorage.getItem(STORAGE_KEY) === '1')
const copied = ref(false)

const entry = computed(() => getPermanentEntryConfig())
const visible = computed(() => entry.value.bannerEnabled && !dismissed.value)

async function copyUrl() {
  const ok = await copyText(entry.value.url)
  if (ok) {
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  }
}

function dismiss() {
  dismissed.value = true
  try {
    sessionStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // ignore
  }
  emit('dismiss')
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

:global(html.dark) .perm-banner {
  background: linear-gradient(90deg, rgba(16, 185, 129, 0.16), rgba(14, 165, 233, 0.16), rgba(16, 185, 129, 0.16));
  border-bottom-color: rgba(52, 211, 153, 0.24);
  color: #e2e8f0;
}

:global(html.dark) .perm-domain {
  color: #34d399;
}

:global(html.dark) .perm-copy-hint {
  color: #38bdf8;
  background: rgba(56, 189, 248, 0.16);
}

:global(html.dark) .perm-close {
  background: rgba(255, 255, 255, 0.12);
  color: #cbd5e1;
}

:global(html.dark) .perm-close:hover {
  background: rgba(255, 255, 255, 0.2);
}

@media (max-width: 768px) {
  .perm-banner {
    height: 30px;
    padding: 0 34px 0 10px;
    font-size: 12px;
  }

  .perm-banner-item {
    gap: 6px;
    padding-right: 36px;
  }

  .perm-pill {
    padding: 1px 6px;
    font-size: 10px;
  }

  .perm-close {
    right: 6px;
    width: 20px;
    height: 20px;
    font-size: 14px;
  }
}
</style>
