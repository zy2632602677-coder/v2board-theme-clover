<template>
  <button
    :type="nativeType"
    class="app-btn"
    :class="[
      `app-btn--${variant}`,
      `app-btn--${size}`,
      {
        'app-btn--block': block,
        'app-btn--active': active,
        'app-btn--loading': loading,
        'app-btn--icon-only': size === 'icon'
      }
    ]"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    :aria-pressed="active ? 'true' : undefined"
    v-bind="$attrs"
  >
    <span v-if="loading" class="app-btn__spinner" aria-hidden="true"></span>
    <span v-else-if="$slots.icon" class="app-btn__icon" aria-hidden="true">
      <slot name="icon" />
    </span>

    <span v-if="$slots.default" class="app-btn__label">
      <slot />
    </span>

    <span v-if="$slots.suffix && !loading" class="app-btn__icon" aria-hidden="true">
      <slot name="suffix" />
    </span>
  </button>
</template>

<script setup lang="ts">
defineOptions({
  inheritAttrs: false
})

export type AppButtonVariant = 'primary' | 'secondary' | 'soft' | 'warning' | 'danger' | 'ghost'
export type AppButtonSize = 'sm' | 'md' | 'lg' | 'icon'

interface Props {
  variant?: AppButtonVariant
  size?: AppButtonSize
  active?: boolean
  loading?: boolean
  disabled?: boolean
  block?: boolean
  nativeType?: 'button' | 'submit' | 'reset'
}

withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  active: false,
  loading: false,
  disabled: false,
  block: false,
  nativeType: 'button'
})
</script>

<style scoped>
/* ============================================================
 * Clover 全站公共按钮组件
 * 设计原则：去 AI 发光渐变 · 原生实体触感 · 6 种语义状态 + active/loading/disabled
 * ============================================================ */
.app-btn {
  --btn-font: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', 'Segoe UI', sans-serif;

  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-family: var(--btn-font);
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.01em;
  white-space: nowrap;
  user-select: none;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  border: 1px solid transparent;
  text-decoration: none;
  box-sizing: border-box;
  outline: none;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease,
    box-shadow 0.15s ease,
    transform 0.1s ease;
}

.app-btn:focus-visible {
  box-shadow: 0 0 0 3px rgba(3, 105, 161, 0.22);
}

.app-btn--block {
  width: 100%;
}

/* 尺寸规格 */
.app-btn--sm {
  height: 30px;
  padding: 0 11px;
  font-size: 12.5px;
  border-radius: 7px;
}

.app-btn--md {
  height: 36px;
  padding: 0 16px;
  font-size: 13.5px;
  border-radius: 8px;
}

.app-btn--lg {
  height: 42px;
  padding: 0 20px;
  font-size: 14.5px;
  border-radius: 10px;
}

.app-btn--icon {
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: 8px;
}

/* 图标与文字居中 */
.app-btn__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.app-btn__icon :deep(svg),
.app-btn--icon-only :deep(svg) {
  display: block;
  flex-shrink: 0;
}

.app-btn__label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

/* 1. 主操作按钮（确认/提交/购买）：沉稳深海钢蓝纯色（与七号星球落地页一致） */
.app-btn--primary {
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #0f304d 100%);
  border-color: #0f2942;
  color: #ffffff;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.16),
    0 2px 6px rgba(15, 23, 42, 0.14);
}

.app-btn--primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #162238 0%, #1e3a5f 60%, #0369a1 100%);
  border-color: #0369a1;
}

.app-btn--primary:active:not(:disabled) {
  background: #0f172a;
  transform: translateY(0.5px);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.22);
}

/* 2. 次要按钮（取消/返回/刷新/快捷选项）：干净白底 + 中性细边 */
.app-btn--secondary {
  background-color: #ffffff;
  border-color: rgba(15, 23, 42, 0.12);
  color: #1e293b;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}

.app-btn--secondary:hover:not(:disabled) {
  background-color: #f4f7fb;
  border-color: rgba(3, 105, 161, 0.28);
  color: #0369a1;
}

.app-btn--secondary:active:not(:disabled) {
  background-color: #e8eff7;
  transform: translateY(0.5px);
  box-shadow: none;
}

/* 选中态（快捷金额、筛选切换等） */
.app-btn--secondary.app-btn--active,
.app-btn--soft.app-btn--active {
  background-color: #e0f2fe;
  border-color: #0284c7;
  color: #0369a1;
  font-weight: 600;
  box-shadow: 0 0 0 1px rgba(2, 132, 199, 0.16);
}

/* 3. 轻量主题按钮（预览/辅助操作）：冰川天青雾底 */
.app-btn--soft {
  background-color: #eef6fc;
  border-color: #cfe5f7;
  color: #0369a1;
}

.app-btn--soft:hover:not(:disabled) {
  background-color: #e0effb;
  border-color: #abd2f2;
  color: #075985;
}

.app-btn--soft:active:not(:disabled) {
  background-color: #d2e7f8;
  transform: translateY(0.5px);
}

/* 4. 警告确认按钮（重置流量/重置订阅/重试）：沉稳琥珀色 */
.app-btn--warning {
  background-color: #c7771a;
  border-color: #b16814;
  color: #ffffff;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.15),
    0 1px 2px rgba(15, 23, 42, 0.10);
}

.app-btn--warning:hover:not(:disabled) {
  background-color: #b46a14;
  border-color: #9e5c10;
}

.app-btn--warning:active:not(:disabled) {
  background-color: #9f5d11;
  transform: translateY(0.5px);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.18);
}

/* 5. 危险操作按钮（确认删除/确认取消订单）：沉稳砖红 */
.app-btn--danger {
  background-color: #cc3d3d;
  border-color: #b53232;
  color: #ffffff;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    0 1px 2px rgba(15, 23, 42, 0.10);
}

.app-btn--danger:hover:not(:disabled) {
  background-color: #b83434;
  border-color: #9e2a2a;
}

.app-btn--danger:active:not(:disabled) {
  background-color: #a12c2c;
  transform: translateY(0.5px);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.18);
}

/* 6. 幽灵/关闭按钮：无边框透明底 */
.app-btn--ghost {
  background-color: transparent;
  border-color: transparent;
  color: #64748b;
}

.app-btn--ghost:hover:not(:disabled) {
  background-color: rgba(15, 23, 42, 0.055);
  color: #1e293b;
}

.app-btn--ghost:active:not(:disabled) {
  background-color: rgba(15, 23, 42, 0.09);
  transform: translateY(0.5px);
}

/* 禁用态：干净清晰的中性灰阶，告别发虚塑料感（加载态保留原色） */
.app-btn:disabled:not(.app-btn--loading) {
  background-color: #eff3f2;
  border-color: #e0e7e5;
  color: #94a3b8;
  box-shadow: none;
  cursor: not-allowed;
  transform: none;
}

.app-btn--ghost:disabled:not(.app-btn--loading) {
  background-color: transparent;
  border-color: transparent;
  color: #cbd5e1;
}

/* 加载态：保留按钮原色系，防止点击 */
.app-btn--loading {
  cursor: wait;
  opacity: 0.88;
}

.app-btn__spinner {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 1.8px solid currentColor;
  border-right-color: transparent;
  animation: app-btn-spin 0.7s linear infinite;
  flex-shrink: 0;
}

@keyframes app-btn-spin {
  to {
    transform: rotate(360deg);
  }
}

/* ============================================================
 * 深色模式全状态适配（同时兼容 Teleport 弹窗与普通页面）
 * ============================================================ */
:global(html.dark) .app-btn:focus-visible {
  box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.28);
}

:global(html.dark) .app-btn--primary {
  background: linear-gradient(135deg, #0369a1 0%, #0284c7 100%);
  border-color: #38bdf8;
  color: #ffffff;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.16),
    0 1px 3px rgba(0, 0, 0, 0.35);
}

:global(html.dark) .app-btn--primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #0284c7 0%, #0ea5e9 100%);
  border-color: #7dd3fc;
}

:global(html.dark) .app-btn--primary:active:not(:disabled) {
  background: #075985;
}

:global(html.dark) .app-btn--secondary {
  background-color: #182330;
  border-color: rgba(148, 163, 184, 0.22);
  color: #e2e8f0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.28);
}

:global(html.dark) .app-btn--secondary:hover:not(:disabled) {
  background-color: #1f2d3d;
  border-color: rgba(148, 163, 184, 0.34);
  color: #f8fafc;
}

:global(html.dark) .app-btn--secondary:active:not(:disabled) {
  background-color: #141d28;
}

:global(html.dark) .app-btn--secondary.app-btn--active,
:global(html.dark) .app-btn--soft.app-btn--active {
  background-color: rgba(56, 189, 248, 0.18);
  border-color: #38bdf8;
  color: #bae6fd;
  box-shadow: 0 0 0 1px rgba(56, 189, 248, 0.24);
}

:global(html.dark) .app-btn--soft {
  background-color: rgba(56, 189, 248, 0.12);
  border-color: rgba(56, 189, 248, 0.24);
  color: #7dd3fc;
}

:global(html.dark) .app-btn--soft:hover:not(:disabled) {
  background-color: rgba(56, 189, 248, 0.20);
  border-color: rgba(125, 211, 252, 0.36);
  color: #bae6fd;
}

:global(html.dark) .app-btn--warning {
  background-color: #c4761c;
  border-color: #db8c2f;
  color: #ffffff;
}

:global(html.dark) .app-btn--warning:hover:not(:disabled) {
  background-color: #d48222;
}

:global(html.dark) .app-btn--danger {
  background-color: #c93b3b;
  border-color: #de5454;
  color: #ffffff;
}

:global(html.dark) .app-btn--danger:hover:not(:disabled) {
  background-color: #d94646;
}

:global(html.dark) .app-btn--ghost {
  color: #94a3b8;
}

:global(html.dark) .app-btn--ghost:hover:not(:disabled) {
  background-color: rgba(148, 163, 184, 0.12);
  color: #f1f5f9;
}

:global(html.dark) .app-btn--ghost:active:not(:disabled) {
  background-color: rgba(148, 163, 184, 0.18);
}

:global(html.dark) .app-btn:disabled:not(.app-btn--loading) {
  background-color: #18222d;
  border-color: rgba(148, 163, 184, 0.12);
  color: #475569;
  box-shadow: none;
}

:global(html.dark) .app-btn--ghost:disabled:not(.app-btn--loading) {
  background-color: transparent;
  border-color: transparent;
  color: #475569;
}
</style>
