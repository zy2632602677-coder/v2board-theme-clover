<template>
  <div
    class="login-theme relative w-full min-h-[100svh] overflow-x-hidden"
    :class="[
      loginSkinClass,
      {
        'login-mint-bg': isDefaultBackground,
        'h-[100svh] overflow-hidden': isInteractiveEffectBackground
      }
    ]"
    :data-hyperspeed-preset="resolvedHyperspeedPreset"
  >
    <!-- 淡雅薄荷绿氛围光晕（默认背景显示，与登录后主题呼应） -->
    <div v-if="isDefaultBackground" class="login-ambient-orbs" aria-hidden="true">
      <div class="login-orb login-orb-1"></div>
      <div class="login-orb login-orb-2"></div>
    </div>
    <!-- Galaxy 星空背景 -->
    <div
      v-if="loginBackgroundType === 'galaxy'"
      class="absolute inset-0 w-full h-full overflow-hidden bg-black z-0"
    >
      <Galaxy
        :mouse-interaction="true"
        :mouse-repulsion="true"
        :density="1"
        :glow-intensity="0.5"
        :saturation="0"
        :hue-shift="140"
        :transparent="false"
        :twinkle-intensity="0.3"
        :rotation-speed="0.1"
        :repulsion-strength="2"
        :star-speed="0.5"
        :speed="1"
      />
    </div>

    <!-- Aurora 极光背景 -->
    <div
      v-if="loginBackgroundType === 'aurora'"
      class="absolute inset-0 w-full h-full overflow-hidden bg-black z-0"
    >
      <Aurora
        :color-stops="['#7cff67', '#171D22', '#7cff67']"
        :amplitude="1.0"
        :blend="0.5"
        :speed="1.0"
        :intensity="1.0"
        class="w-full h-full"
      />
    </div>

    <!-- DarkVeil 暗黑面纱背景 -->
    <DarkVeil
      v-if="loginBackgroundType === 'darkveil'"
      class="absolute inset-0 w-full h-full z-0"
    />

    <!-- Hyperspeed 超光速背景 -->
    <Hyperspeed
      v-if="loginBackgroundType === 'hyperspeed'"
      :effect-options="currentHyperspeedOptions"
      class="absolute inset-0 w-full h-full bg-black z-0"
    />

    <!-- Lightning 闪电背景 -->
    <div
      v-if="loginBackgroundType === 'lightning'"
      class="absolute inset-0 w-full h-full bg-black z-0"
    >
      <Lightning
        :hue="160"
        :x-offset="0"
        :speed="1"
        :intensity="1"
        :size="1"
        class="w-full h-full"
      />
    </div>

    <!-- Particles 粒子背景 -->
    <div
      v-if="loginBackgroundType === 'particles'"
      class="absolute inset-0 w-full h-full overflow-hidden bg-black z-0"
    >
      <Particles
        :particle-count="200"
        :particle-spread="10"
        :speed="0.1"
        :particle-base-size="100"
        :move-particles-on-hover="true"
        :particle-hover-factor="2"
        :alpha-particles="true"
        :disable-rotation="false"
        class="w-full h-full"
      />
    </div>

    <!-- LightRays 光线背景 -->
    <div
      v-if="loginBackgroundType === 'lightrays'"
      class="absolute inset-0 w-full h-full overflow-hidden bg-black z-0"
    >
      <LightRays
        rays-color="#9ef5de"
        :rays-speed="1"
        :light-spread="0.95"
        :ray-length="2.0"
        :fade-distance="1.35"
        :saturation="1.1"
        :mouse-influence="0.35"
        :noise-amount="0"
        :distortion="0"
        :pulsating="true"
        class="w-full h-full"
      />
    </div>

    <!-- 自定义图片背景（custom / image / image-api） -->
    <div
      v-if="isCustomImageBackground"
      class="fixed inset-0 w-full h-full z-0"
      :style="{
        backgroundImage: `url(${customBackgroundUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }"
      aria-hidden="true"
    >
      <div class="absolute inset-0 bg-slate-900/20"></div>
    </div>

    <!-- 视频背景 (video 或 video-api) -->
    <video
      v-if="(loginBackgroundType === 'video' || loginBackgroundType === 'video-api') && customBackgroundUrl"
      :src="customBackgroundUrl"
      autoplay
      loop
      muted
      playsinline
      class="fixed inset-0 w-full h-full object-cover z-0"
    />

    <!-- 主要内容区域（桌面端左右双栏：品牌展示 + 登录卡片；移动端紧凑单栏直达登录） -->
    <div
      class="login-stage-wrap flex items-center justify-center px-4 sm:px-6 lg:px-10 pt-[calc(1rem+env(safe-area-inset-top,0px))] pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] z-10"
      :class="[
        isInteractiveEffectBackground
          ? 'absolute inset-0 overflow-y-auto pointer-events-none'
          : 'relative min-h-[100svh]',
        { 'is-dark-backdrop': !isDefaultBackground }
      ]"
    >
      <div
        class="login-unified-shell w-full my-auto"
        :class="{
          'pointer-events-auto': isInteractiveEffectBackground
        }"
      >
      <!-- 左侧品牌与服务亮点展示区（桌面端双栏呈现，融合原落地页核心叙事） -->
      <section class="login-showcase-panel" aria-label="Brand Overview">
        <div class="showcase-eyebrow">
          <span class="showcase-eyebrow-dot" aria-hidden="true"></span>
          <span v-if="landingBranding.badgeCode" class="showcase-eyebrow-code">{{ landingBranding.badgeCode }}</span>
          <span v-if="landingBranding.badgeCode" class="showcase-eyebrow-sep">·</span>
          <span>{{ landingBranding.badgeLabel || showcaseCopy.eyebrow }}</span>
        </div>

        <h1 class="showcase-title">
          <span class="showcase-title-main">{{ landingBranding.heroTitle || logoInfo.text }}</span>
          <span class="showcase-title-sub">{{ landingBranding.heroSubtitle || showcaseCopy.subtitle }}</span>
        </h1>

        <p class="showcase-desc">
          {{ landingBranding.heroDescription || showcaseCopy.description }}
        </p>

        <div class="showcase-features">
          <div v-for="feat in showcaseCopy.features" :key="feat.title" class="showcase-feature-card">
            <span class="showcase-feature-icon" aria-hidden="true">
              <Zap v-if="feat.icon === 'zap'" class="w-4 h-4" />
              <ShieldCheck v-else-if="feat.icon === 'shield'" class="w-4 h-4" />
              <Globe v-else class="w-4 h-4" />
            </span>
            <div class="showcase-feature-copy">
              <div class="showcase-feature-title">{{ feat.title }}</div>
              <div class="showcase-feature-desc">{{ feat.desc }}</div>
            </div>
          </div>
        </div>

        <div class="showcase-metrics-row">
          <div
            v-for="(metric, idx) in showcaseMetrics"
            :key="`${idx}-${metric.value}`"
            class="showcase-metric-pill"
          >
            <span class="showcase-metric-val">{{ metric.value }}</span>
            <span class="showcase-metric-label">{{ metric.label }}</span>
          </div>
        </div>

        <div v-if="permanentEntry.enabled" class="showcase-entry-tip">
          <span class="showcase-entry-badge">{{ showcaseCopy.permanentLabel }}</span>
          <code class="showcase-entry-domain">{{ permanentEntry.domain }}</code>
        </div>
      </section>

      <!-- 右侧登录/注册主卡片 -->
      <div class="login-form-column w-full max-w-md mx-auto">
      <Card class="login-glass-card w-full py-0 gap-0 overflow-hidden">
        <!-- 卡片右上角语言与深浅色快捷切换 -->
        <div class="login-card-controls">
          <LanguageToggle theme="mint" size="icon" type="dropdown" />
          <ThemeToggle variant="default" />
        </div>

        <CardContent class="login-card-body px-7 pb-7 pt-12 sm:px-8 sm:pb-8 sm:pt-12 space-y-6">
          <!-- Logo和标题区域（全站统一：图片URL渲染图片，文字/字母渲染文字Logo，SIZE控制大小） -->
          <div class="text-center space-y-3">
            <!-- 图片Logo区域 -->
            <div v-if="logoInfo.isImage" class="flex justify-center">
              <img
                :src="logoInfo.imageUrl"
                :alt="config.appName"
                :style="{
                  height: `${logoInfo.size}px`,
                  width: 'auto',
                  maxWidth: '100%'
                }"
                class="object-contain drop-shadow-sm"
                @error="handleLogoError"
              />
            </div>

            <!-- 文字Logo区域：使用与官方 APP 统一的纯白超椭圆星环图标 -->
            <div v-else class="login-brand-lockup-wrap">
              <img
                src="/brand/planet7-app-icon.png?v=6"
                :alt="logoInfo.text"
                class="login-brand-mark"
              />
              <div class="login-brand-name">{{ logoInfo.text }}</div>
            </div>
          </div>

          <!-- 登录/注册切换（独立缓动滑块） -->
          <Tabs v-model="activeTab" class="w-full">
            <TabsList class="login-tabs-list relative grid w-full grid-cols-2">
              <div
                class="login-tab-slider"
                :class="{ 'is-register': activeTab === 'register' }"
                aria-hidden="true"
              ></div>
              <TabsTrigger value="login" class="login-tab-trigger">{{ tString('auth.login') }}</TabsTrigger>
              <TabsTrigger value="register" class="login-tab-trigger">{{ tString('auth.register') }}</TabsTrigger>
            </TabsList>

            <!-- 登录表单 -->
            <TabsContent value="login" class="login-tab-panel space-y-4 mt-5">
              <div class="space-y-4">
                <div class="text-center space-y-1">
                  <h3 class="login-form-title text-[17px] font-semibold tracking-tight">{{ tString('auth.loginForm.title') }}</h3>
                  <p class="login-form-subtitle text-[13px]">
                    {{ tString('auth.loginForm.subtitle') }}
                  </p>
                </div>

                <!-- 邮箱输入 -->
                <div class="space-y-1.5">
                  <Label for="email" class="login-field-label">{{ tString('auth.loginForm.emailLabel') }}</Label>
                  <div class="login-input-wrap">
                    <Mail class="login-input-icon" />
                    <Input
                      id="email"
                      v-model="loginForm.email"
                      type="email"
                      :placeholder="tString('auth.loginForm.emailPlaceholder')"
                      class="login-input login-input-with-icon"
                      required
                      :disabled="isLoading"
                      @keyup.enter="handleLogin"
                    />
                  </div>
                </div>

                <div class="text-right -mb-1">
                  <a
                    href="#"
                    tabindex="-1"
                    class="login-link text-[13px] font-medium"
                    @click.prevent="loginMode = loginMode === 'password' ? 'code' : 'password'"
                  >{{ loginMode === 'password' ? '使用邮箱验证码登录' : '使用密码登录' }}</a>
                </div>

                <!-- 邮箱验证码登录 -->
                <div v-if="loginMode === 'code'" class="space-y-1.5">
                  <Label for="login-email-code" class="login-field-label">邮箱验证码</Label>
                  <div class="flex gap-2">
                    <div class="login-input-wrap flex-1">
                      <KeyRound class="login-input-icon" />
                      <Input
                        id="login-email-code"
                        v-model="loginForm.emailCode"
                        type="text"
                        maxlength="6"
                        placeholder="请输入 6 位验证码"
                        class="login-input login-input-with-icon"
                        :disabled="isLoading"
                        @keyup.enter="handleLogin"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      class="login-outline-btn whitespace-nowrap"
                      :disabled="loginCodeSending || loginCodeCountdown > 0 || !loginForm.email"
                      @click="sendLoginCode"
                    >
                      {{ loginCodeCountdown > 0 ? `${loginCodeCountdown}s` : '获取验证码' }}
                    </Button>
                  </div>
                </div>

                <!-- 密码输入 -->
                <div v-if="loginMode === 'password'" class="space-y-1.5">
                  <Label for="password" class="login-field-label">{{ tString('auth.loginForm.passwordLabel') }}</Label>
                  <div class="login-input-wrap">
                    <Lock class="login-input-icon" />
                    <Input
                      id="password"
                      v-model="loginForm.password"
                      :type="showLoginPassword ? 'text' : 'password'"
                      :placeholder="tString('auth.loginForm.passwordPlaceholder')"
                      class="login-input login-input-with-icon login-input-with-action"
                      required
                      :disabled="isLoading"
                      @keyup.enter="handleLogin"
                    />
                    <button
                      type="button"
                      tabindex="-1"
                      class="login-password-toggle"
                      :aria-label="showLoginPassword ? '隐藏密码' : '显示密码'"
                      @click="showLoginPassword = !showLoginPassword"
                    >
                      <EyeOff v-if="showLoginPassword" class="w-4 h-4" />
                      <Eye v-else class="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div class="text-right -mt-1">
                  <a
                    href="#"
                    tabindex="-1"
                    class="login-link text-[13px] font-medium"
                    @click.prevent="showForgotPassword = true"
                  >
                    {{ tString('auth.loginForm.forgotPasswordLink') }}
                  </a>
                </div>

                <!-- 记住我 -->
                <div class="flex items-center space-x-2 pt-0.5">
                  <Checkbox
                    id="remember"
                    v-model="loginForm.remember"
                  />
                  <Label for="remember" class="login-checkbox-label text-[13px] font-normal cursor-pointer select-none">{{ tString('auth.loginForm.rememberMeLabel') }}</Label>
                </div>

                <!-- 验证码（登录） -->
                <CaptchaWidget
                  v-if="captchaConfig.login.hasAny"
                  ref="loginCaptchaRef"
                  v-model="loginCaptchaToken"
                  page="login"
                  @verified="onLoginCaptchaVerified"
                  @expired="onLoginCaptchaExpired"
                  @error="onLoginCaptchaError"
                />

                <!-- 登录按钮 -->
                <Button
                  @click="handleLogin"
                  class="login-primary-btn w-full"
                  :disabled="isLoading"
                >
                  <svg v-if="isLoading" class="mr-2 h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {{ isLoading ? tString('auth.loginForm.loggingIn') : tString('auth.loginForm.loginButton') }}
                </Button>
              </div>
            </TabsContent>

            <!-- 注册表单 -->
            <TabsContent value="register" class="login-tab-panel space-y-4 mt-5">
              <div class="space-y-4">
                <div class="text-center space-y-1">
                  <h3 class="login-form-title text-[17px] font-semibold tracking-tight">{{ tString('auth.registerForm.title') }}</h3>
                  <p class="login-form-subtitle text-[13px]">
                    {{ tString('auth.registerForm.subtitle') }}
                  </p>
                </div>

                <!-- 邮箱输入 -->
                <div class="space-y-1.5">
                  <Label for="register-email" class="login-field-label">{{ tString('auth.registerForm.emailLabel') }}</Label>

                  <!-- 启用邮箱白名单时的组合输入框（自定义主题下拉菜单） -->
                  <div
                    v-if="backendConfig?.email_whitelist_suffix && backendConfig.email_whitelist_suffix.length > 0"
                    class="login-email-combo flex items-stretch overflow-hidden"
                    :class="{ 'is-open': isSuffixDropdownOpen }"
                  >
                    <div class="login-input-wrap flex-1">
                      <Mail class="login-input-icon" />
                      <Input
                        v-model="registerForm.emailPrefix"
                        type="text"
                        :placeholder="tString('auth.registerForm.emailPrefixPlaceholder')"
                        class="login-combo-input border-0 rounded-none bg-transparent shadow-none h-11 pl-10 pr-2 flex-1 focus-visible:ring-0 focus-visible:border-transparent"
                        :disabled="isLoading"
                        required
                      />
                    </div>
                    <div class="login-email-at flex items-center px-2.5 text-sm border-x select-none">@</div>
                    <button
                      ref="suffixTriggerRef"
                      type="button"
                      class="login-suffix-trigger"
                      :disabled="isLoading"
                      :aria-expanded="isSuffixDropdownOpen"
                      @click.stop="toggleSuffixDropdown"
                    >
                      <span class="truncate">{{ (registerForm.emailSuffix || '').replace('@', '') }}</span>
                      <ChevronDown class="login-suffix-chevron" :class="{ 'is-rotated': isSuffixDropdownOpen }" />
                    </button>

                    <!-- 使用 Teleport 避免被外层卡片 overflow-hidden 裁切 -->
                    <Teleport to="body">
                      <Transition name="login-dropdown-fade">
                        <div
                          v-if="isSuffixDropdownOpen"
                          ref="suffixMenuRef"
                          class="login-suffix-menu"
                          :style="{
                            top: `${suffixMenuPos.top}px`,
                            left: `${suffixMenuPos.left}px`,
                            minWidth: `${suffixMenuPos.width}px`
                          }"
                          role="listbox"
                        >
                          <button
                            v-for="suffix in backendConfig.email_whitelist_suffix"
                            :key="suffix"
                            type="button"
                            role="option"
                            :aria-selected="registerForm.emailSuffix === suffix"
                            class="login-suffix-option"
                            :class="{ 'is-selected': registerForm.emailSuffix === suffix }"
                            @click="selectEmailSuffix(suffix)"
                          >
                            <span class="truncate">{{ suffix.replace('@', '') }}</span>
                            <Check v-if="registerForm.emailSuffix === suffix" class="w-4 h-4 shrink-0 text-[#43b39c]" />
                          </button>
                        </div>
                      </Transition>
                    </Teleport>
                  </div>

                  <!-- 未启用邮箱白名单时的普通输入框 -->
                  <div v-else class="login-input-wrap">
                    <Mail class="login-input-icon" />
                    <Input
                      id="register-email"
                      v-model="registerForm.email"
                      type="email"
                      :placeholder="tString('auth.registerForm.emailPlaceholder')"
                      class="login-input login-input-with-icon"
                      required
                      :disabled="isLoading"
                    />
                  </div>
                </div>

                <!-- 密码输入 -->
                <div class="space-y-1.5">
                  <Label for="register-password" class="login-field-label">{{ tString('auth.registerForm.passwordLabel') }}</Label>
                  <div class="login-input-wrap">
                    <Lock class="login-input-icon" />
                    <Input
                      id="register-password"
                      v-model="registerForm.password"
                      :type="showRegisterPassword ? 'text' : 'password'"
                      :placeholder="tString('auth.registerForm.passwordPlaceholder')"
                      class="login-input login-input-with-icon login-input-with-action"
                      required
                      :disabled="isLoading"
                    />
                    <button
                      type="button"
                      tabindex="-1"
                      class="login-password-toggle"
                      :aria-label="showRegisterPassword ? '隐藏密码' : '显示密码'"
                      @click="showRegisterPassword = !showRegisterPassword"
                    >
                      <EyeOff v-if="showRegisterPassword" class="w-4 h-4" />
                      <Eye v-else class="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <!-- 确认密码 -->
                <div class="space-y-1.5">
                  <Label for="confirm-password" class="login-field-label">{{ tString('auth.registerForm.confirmPasswordLabel') }}</Label>
                  <div class="login-input-wrap">
                    <Lock class="login-input-icon" />
                    <Input
                      id="confirm-password"
                      v-model="registerForm.confirmPassword"
                      :type="showConfirmPassword ? 'text' : 'password'"
                      :placeholder="tString('auth.registerForm.confirmPasswordPlaceholder')"
                      class="login-input login-input-with-icon login-input-with-action"
                      required
                      :disabled="isLoading"
                    />
                    <button
                      type="button"
                      tabindex="-1"
                      class="login-password-toggle"
                      :aria-label="showConfirmPassword ? '隐藏密码' : '显示密码'"
                      @click="showConfirmPassword = !showConfirmPassword"
                    >
                      <EyeOff v-if="showConfirmPassword" class="w-4 h-4" />
                      <Eye v-else class="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <!-- 邮箱验证码（当启用邮箱验证时显示） -->
                <div v-if="backendConfig?.is_email_verify" class="space-y-1.5">
                  <Label for="register-email-code" class="login-field-label">{{ tString('auth.registerForm.emailCodeLabel') }}</Label>
                  <div class="flex gap-2">
                    <div class="login-input-wrap flex-1">
                      <KeyRound class="login-input-icon" />
                      <Input
                        id="register-email-code"
                        v-model="registerForm.emailCode"
                        type="text"
                        :placeholder="tString('auth.registerForm.emailCodePlaceholder')"
                        class="login-input login-input-with-icon"
                        :disabled="isLoading"
                        required
                      />
                    </div>
                    <Button
                      type="button"
                      @click="sendRegisterEmailCode"
                      :disabled="!canSendRegisterEmailCode || registerEmailCodeSending"
                      variant="outline"
                      class="login-outline-btn whitespace-nowrap"
                    >
                      {{ registerEmailCodeCountdown > 0 ? `${registerEmailCodeCountdown}s` : tString('auth.registerForm.getCodeButton') }}
                    </Button>
                  </div>
                </div>

                <!-- 邀请码 -->
                <div class="space-y-1.5">
                  <Label for="invite-code" class="login-field-label">{{ tString('auth.registerForm.inviteCodeLabel') }}</Label>
                  <div class="login-input-wrap">
                    <Ticket class="login-input-icon" />
                    <Input
                      id="invite-code"
                      v-model="registerForm.inviteCode"
                      type="text"
                      :placeholder="tString('auth.registerForm.inviteCodePlaceholder')"
                      class="login-input login-input-with-icon"
                      :disabled="isLoading"
                    />
                  </div>
                </div>

                <!-- 同意条款 -->
                <div v-if="termsConfig.enabled" class="flex items-center space-x-2 pt-0.5">
                  <Checkbox
                    id="agree-terms"
                    v-model="registerForm.agreeTerms"
                    required
                  />
                  <Label for="agree-terms" class="login-checkbox-label text-[13px] font-normal cursor-pointer select-none">
                    {{ tString('auth.registerForm.agreeTermsText') }}
                    <button
                      type="button"
                      @click="showTermsModal = true"
                      class="login-link cursor-pointer bg-transparent border-none p-0 font-medium"
                    >
                      {{ tString('auth.registerForm.termsOfServiceLink') }}
                    </button>
                  </Label>
                </div>

                <!-- 验证码（注册） -->
                <CaptchaWidget
                  v-if="captchaConfig.register.hasAny"
                  ref="registerCaptchaRef"
                  v-model="registerCaptchaToken"
                  page="register"
                  @verified="onRegisterCaptchaVerified"
                  @expired="onRegisterCaptchaExpired"
                  @error="onRegisterCaptchaError"
                />

                <!-- 注册按钮 -->
                <Button
                  @click="handleRegister"
                  class="login-primary-btn w-full"
                  :disabled="isLoading || (termsConfig.enabled && !registerForm.agreeTerms)"
                >
                  <svg v-if="isLoading" class="mr-2 h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {{ isLoading ? tString('auth.registerForm.registering') : tString('auth.registerForm.registerButton') }}
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <!-- 移动端精简品牌亮点胶囊条（首屏紧凑呈现，不挤压表单） -->
      <div class="login-mobile-highlights" aria-label="Service Highlights">
        <span v-for="feat in showcaseCopy.features" :key="feat.title" class="mobile-highlight-chip">
          {{ feat.shortTitle }}
        </span>
      </div>
      </div>
      </div>
    </div>
  </div>

  <!-- 忘记密码模态框容器 -->
  <div v-if="showForgotPassword" class="fixed inset-0 z-[1000] flex items-center justify-center p-4">
    <!-- 背景遮罩 -->
    <div class="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" @click="showForgotPassword = false"></div>

    <!-- Dialog 容器 -->
    <div class="relative z-10 flex flex-col items-center w-full max-w-[440px]">
      <!-- Dialog 内容 -->
      <div class="login-modal-card w-full max-h-[82vh] overflow-y-auto">
        <!-- Dialog 头部 -->
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 class="text-[17px] font-semibold text-[#1d1d1f]">{{ tString('auth.forgotPasswordForm.title') }}</h2>
          </div>
          <button
            type="button"
            @click="showForgotPassword = false"
            class="login-modal-close"
            :aria-label="tString('common.close')"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Dialog 内容 -->
        <div class="p-6 space-y-4">
          <!-- 邮箱输入 -->
          <div class="space-y-1.5">
            <Label for="forgot-email" class="login-field-label">{{ tString('auth.forgotPasswordForm.emailLabel') }}</Label>
            <div class="login-input-wrap">
              <Mail class="login-input-icon" />
              <Input
                id="forgot-email"
                v-model="forgotForm.email"
                type="email"
                :placeholder="tString('auth.forgotPasswordForm.emailPlaceholder')"
                class="login-input login-input-with-icon"
                required
              />
            </div>
          </div>

          <!-- 新密码输入 -->
          <div class="space-y-1.5">
            <Label for="forgot-password" class="login-field-label">{{ tString('auth.forgotPasswordForm.newPasswordLabel') }}</Label>
            <div class="login-input-wrap">
              <Lock class="login-input-icon" />
              <Input
                id="forgot-password"
                v-model="forgotForm.password"
                type="password"
                :placeholder="tString('auth.forgotPasswordForm.newPasswordPlaceholder')"
                class="login-input login-input-with-icon"
                required
              />
            </div>
          </div>

          <!-- 确认新密码 -->
          <div class="space-y-1.5">
            <Label for="forgot-confirm-password" class="login-field-label">{{ tString('auth.forgotPasswordForm.confirmPasswordLabel') }}</Label>
            <div class="login-input-wrap">
              <Lock class="login-input-icon" />
              <Input
                id="forgot-confirm-password"
                v-model="forgotForm.confirmPassword"
                type="password"
                :placeholder="tString('auth.forgotPasswordForm.confirmPasswordPlaceholder')"
                class="login-input login-input-with-icon"
                required
              />
            </div>
          </div>

          <!-- 邮箱验证码 -->
          <div class="space-y-1.5">
            <Label for="forgot-email-code" class="login-field-label">{{ tString('auth.forgotPasswordForm.emailCodeLabel') }}</Label>
            <div class="flex gap-2">
              <div class="login-input-wrap flex-1">
                <KeyRound class="login-input-icon" />
                <Input
                  id="forgot-email-code"
                  v-model="forgotForm.emailCode"
                  type="text"
                  :placeholder="tString('auth.forgotPasswordForm.emailCodePlaceholder')"
                  class="login-input login-input-with-icon"
                  required
                />
              </div>
              <Button
                type="button"
                @click="sendForgotEmailCode"
                :disabled="!canSendForgotEmailCode || forgotEmailCodeSending"
                variant="outline"
                class="login-outline-btn whitespace-nowrap"
              >
                {{ forgotEmailCodeCountdown > 0 ? `${forgotEmailCodeCountdown}s` : tString('auth.forgotPasswordForm.getCodeButton') }}
              </Button>
            </div>
          </div>

          <!-- 提交按钮 -->
          <div class="flex justify-end gap-2.5 pt-3">
            <Button
              type="button"
              variant="outline"
              class="login-secondary-btn"
              @click="showForgotPassword = false"
            >
              {{ tString('auth.forgotPasswordForm.cancelButton') }}
            </Button>
            <Button
              type="button"
              class="login-primary-btn px-6"
              @click="handleForgotPassword"
              :disabled="forgotPasswordLoading"
            >
              {{ forgotPasswordLoading ? tString('auth.forgotPasswordForm.resetting') : tString('auth.forgotPasswordForm.resetButton') }}
            </Button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 服务条款模态框 -->
  <DialogRoot v-model:open="showTermsModal">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-[1001] bg-slate-900/40 backdrop-blur-xs transition-all duration-200" />
      <DialogContent class="login-modal-card fixed left-[50%] top-[50%] z-[1002] w-[600px] max-w-[90vw] max-h-[80vh] translate-x-[-50%] translate-y-[-50%] overflow-hidden transition-all duration-200 scale-100">
        <!-- 头部 -->
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <DialogTitle class="text-[17px] font-semibold text-[#1d1d1f]">{{ termsConfig.title }}</DialogTitle>
          <DialogClose class="login-modal-close">
            <X class="w-4 h-4" />
          </DialogClose>
        </div>

        <!-- 内容 -->
        <div class="p-6 overflow-y-auto max-h-[60vh]">
          <DialogDescription as-child>
            <div v-html="termsConfig.content" class="login-terms-content prose prose-sm max-w-none text-slate-600"></div>
          </DialogDescription>
        </div>

        <!-- 底部 -->
        <div class="px-6 py-4 border-t border-slate-100 bg-slate-50/70">
          <DialogClose as-child>
            <Button class="login-primary-btn w-full">
              {{ tString('auth.terms.agreeButton') }}
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>

  <!-- 登录页面弹窗提示 -->
  <DialogRoot v-model:open="showLoginPopup">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-[1003] bg-slate-900/40 backdrop-blur-xs transition-all duration-200" />
      <DialogContent class="login-modal-card fixed left-[50%] top-[50%] z-[1004] w-[410px] max-w-[90vw] max-h-[80vh] translate-x-[-50%] translate-y-[-50%] overflow-hidden transition-all duration-200 scale-100">
        <!-- 头部 -->
        <div class="p-6 text-center border-b border-slate-100 bg-gradient-to-b from-[#f0fdfa]/80 to-white">
          <!-- 图标 -->
          <div class="mx-auto mb-3.5 w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm" :class="getPopupIconClass()">
            <div class="text-2xl" v-html="getPopupIcon()"></div>
          </div>
          <DialogTitle class="text-[17px] font-semibold text-[#1d1d1f]">{{ loginPopupConfig.title }}</DialogTitle>
        </div>

        <!-- 内容 -->
        <div class="p-6">
          <DialogDescription as-child>
            <div v-html="loginPopupConfig.content" class="text-sm text-slate-600 leading-relaxed"></div>
          </DialogDescription>
        </div>

        <!-- 底部 -->
        <div class="px-6 py-4 border-t border-slate-100 bg-slate-50/70">
          <DialogClose as-child>
            <Button @click="handleLoginPopupClose" class="login-primary-btn w-full">
              {{ loginPopupConfig.buttonText }}
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, watch, nextTick, defineAsyncComponent } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Mail, Lock, Eye, EyeOff, KeyRound, Ticket, X, ChevronDown, Check, Globe, ShieldCheck, Zap } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'

// 密码明文显隐状态
const showLoginPassword = ref(false)
const showRegisterPassword = ref(false)
const showConfirmPassword = ref(false)

// 邮箱后缀自定义下拉状态
const isSuffixDropdownOpen = ref(false)
const suffixTriggerRef = ref<HTMLElement | null>(null)
const suffixMenuRef = ref<HTMLElement | null>(null)
const suffixMenuPos = ref({ top: 0, left: 0, width: 132 })

const updateSuffixMenuPos = () => {
  if (!suffixTriggerRef.value) return
  const rect = suffixTriggerRef.value.getBoundingClientRect()
  const menuWidth = Math.max(rect.width, 148)
  const left = Math.max(12, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12))
  suffixMenuPos.value = {
    top: rect.bottom + 6,
    left,
    width: menuWidth
  }
}

const toggleSuffixDropdown = async () => {
  if (isSuffixDropdownOpen.value) {
    isSuffixDropdownOpen.value = false
    return
  }
  updateSuffixMenuPos()
  isSuffixDropdownOpen.value = true
  await nextTick()
  updateSuffixMenuPos()
}

const selectEmailSuffix = (suffix: string) => {
  registerForm.emailSuffix = suffix
  isSuffixDropdownOpen.value = false
}

const handleDocumentPointerDown = (event: MouseEvent) => {
  if (!isSuffixDropdownOpen.value) return
  const target = event.target as Node | null
  if (
    target &&
    !suffixTriggerRef.value?.contains(target) &&
    !suffixMenuRef.value?.contains(target)
  ) {
    isSuffixDropdownOpen.value = false
  }
}

const handleWindowViewportChange = () => {
  if (isSuffixDropdownOpen.value) {
    updateSuffixMenuPos()
  }
}

const handleDocumentKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && isSuffixDropdownOpen.value) {
    isSuffixDropdownOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('mousedown', handleDocumentPointerDown)
  document.addEventListener('keydown', handleDocumentKeydown)
  window.addEventListener('resize', handleWindowViewportChange)
  window.addEventListener('scroll', handleWindowViewportChange, true)
})

onUnmounted(() => {
  document.removeEventListener('mousedown', handleDocumentPointerDown)
  document.removeEventListener('keydown', handleDocumentKeydown)
  window.removeEventListener('resize', handleWindowViewportChange)
  window.removeEventListener('scroll', handleWindowViewportChange, true)
})

// {{ AURA-X: Modify - 登录页兜底：清理Malio注入的样式与类，避免刷新前污染。Confirmed via zhi___(ID:LoginCleanup)。 }}
const cleanupMalio = () => {
  document.body.classList.remove('malio-theme-active')
  document.body.classList.remove('malio-theme-body')
  document.body.classList.remove('body-grey')
  document.querySelectorAll('link[data-malio-theme], script[data-malio-theme]').forEach(el => el.parentElement?.removeChild(el))
}
onMounted(() => cleanupMalio())

import { apiClient } from '@/api/client'
import {
  getLogoConfig,
  getLandingBrandingConfig,
  getPermanentEntryConfig
} from '@/utils/configLoader'
import {
  resolveCaptchaConfig,
  applyBackendCaptchaConfig,
  getCaptchaRequestField
} from '@/utils/captchaConfig'
import { useToast } from '@/composables/useToast'
import { useGlobalI18n } from '@/i18n'
import LanguageToggle from '@/components/ui/LanguageToggle.vue'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'
import { extractBackendErrorMessage } from '@/utils/apiError'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  DialogRoot,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose
} from 'reka-ui'
import CaptchaWidget from '@/components/CaptchaWidget.vue'
import { hyperspeedPresets } from '@/components/HyperspeedPresets'
import '@/styles/login-skins.css'

const Galaxy = defineAsyncComponent(() => import('@/components/Galaxy.vue'))
const Aurora = defineAsyncComponent(() => import('@/components/Aurora.vue'))
const DarkVeil = defineAsyncComponent(() => import('@/components/DarkVeil.vue'))
const Hyperspeed = defineAsyncComponent(() => import('@/components/Hyperspeed.vue'))
const Lightning = defineAsyncComponent(() => import('@/components/Lightning.vue'))
const Particles = defineAsyncComponent(() => import('@/components/Particles.vue'))
const LightRays = defineAsyncComponent(() => import('@/components/LightRays.vue'))


// 全站统一Logo解析（图片URL自动显示图片，文字/字母自动显示文字Logo，SIZE控制大小）
const logoInfo = computed(() => getLogoConfig((window as any).V2BOARD_CONFIG))
const landingBranding = computed(() => getLandingBrandingConfig((window as any).V2BOARD_CONFIG))
const permanentEntry = computed(() => getPermanentEntryConfig((window as any).V2BOARD_CONFIG))

const showcaseCopy = computed(() => {
  const isEn = (currentLocale?.value || '') === 'en-US'
  if (isEn) {
    return {
      eyebrow: 'Global Cloud Acceleration Network',
      subtitle: 'Fast, Stable & Encrypted Connectivity',
      description: 'Curated low-latency global backbone nodes paired with TLS 1.3 transport optimization and one-click multi-platform subscription.',
      permanentLabel: 'Permanent Entry',
      features: [
        { icon: 'zap', title: 'Low-Latency Dedicated Lines', shortTitle: 'Low Latency', desc: 'Smart routing across curated Asia-Pacific, US & EU clusters.' },
        { icon: 'shield', title: 'TLS 1.3 Encrypted Transport', shortTitle: 'TLS 1.3 Secure', desc: 'End-to-end encrypted traffic with high availability SLA.' },
        { icon: 'globe', title: 'All-Platform One-Click Sync', shortTitle: 'All Platforms', desc: 'Instant subscription import for iOS, Android, macOS & Windows.' }
      ],
      metrics: [
        { value: '99.9%', label: 'Uptime SLA' },
        { value: 'TLS 1.3', label: 'Encryption' },
        { value: 'Multi-DC', label: 'Global PoPs' }
      ]
    }
  }
  return {
    eyebrow: '全球云端骨干加速网络',
    subtitle: '高速稳定 · 全链路加密互联',
    description: '甄选全球低延迟骨干专线节点，融合新一代 TLS 1.3 安全传输与全平台一键订阅，登录后即刻畅享极速网络体验。',
    permanentLabel: '永久防失联',
    features: [
      { icon: 'zap', title: '全球低延迟专线节点', shortTitle: '低延迟专线', desc: '覆盖亚太、欧美多地域高速集群，晚高峰稳定流畅' },
      { icon: 'shield', title: '全链路 TLS 1.3 加密', shortTitle: 'TLS 1.3 安全', desc: '高可用传输架构，隐私安全与连接稳定性兼备' },
      { icon: 'globe', title: '全平台客户端一键订阅', shortTitle: '全平台支持', desc: '支持 iOS / Android / macOS / Windows 扫码或一键导入' }
    ],
    metrics: [
      { value: '99.9%', label: '骨干在线 SLA' },
      { value: 'TLS 1.3', label: '全链路加密' },
      { value: 'Multi-DC', label: '多地域集群' }
    ]
  }
})

const showcaseMetrics = computed(() => {
  if (landingBranding.value.heroMetrics.length > 0) {
    return landingBranding.value.heroMetrics
  }
  return showcaseCopy.value.metrics
})

// 配置数据
const config = computed(() => ({
  appName: logoInfo.value.text
}))

// 登录页面背景类型配置（默认 default，向下兼容旧值 gradient 及直接填图片URL）
const rawBackgroundType = String(
  (window as any).V2BOARD_CONFIG?.LOGIN_PAGE?.BACKGROUND_TYPE ||
  (window as any).V2BOARD_CONFIG?.LOGIN_BACKGROUND_TYPE ||
  (window as any).V2BOARD_CONFIG?.LOGIN_LOGO?.LOGIN_BACKGROUND_TYPE ||
  'default'
).trim()

const isDirectBgUrl = /^(https?:\/\/|\/|\.\/|data:image\/)/i.test(rawBackgroundType)
const loginBackgroundType = ref(
  isDirectBgUrl ? 'custom' : (rawBackgroundType || 'default')
)

// 自定义背景URL（图片或视频）
const customBackgroundUrl = ref('')

// 特效背景列表
const INTERACTIVE_BG_TYPES = new Set([
  'galaxy',
  'aurora',
  'darkveil',
  'hyperspeed',
  'lightning',
  'particles',
  'lightrays'
])

// 是否显示自定义图片背景
const isCustomImageBackground = computed(() =>
  ['custom', 'image', 'image-api'].includes(loginBackgroundType.value) && Boolean(customBackgroundUrl.value)
)

// 是否显示特效画布背景
const isInteractiveEffectBackground = computed(() =>
  INTERACTIVE_BG_TYPES.has(loginBackgroundType.value)
)

// 是否显示默认背景（default / 兼容旧值 gradient / 自定义背景未填地址时回退默认背景）
const isDefaultBackground = computed(() => {
  if (loginBackgroundType.value === 'default' || loginBackgroundType.value === 'gradient') {
    return true
  }
  if (['custom', 'image', 'image-api', 'video', 'video-api'].includes(loginBackgroundType.value)) {
    return !customBackgroundUrl.value
  }
  return !INTERACTIVE_BG_TYPES.has(loginBackgroundType.value)
})

// Hyperspeed 预设配置
const hyperspeedPreset = ref(
  String(
    (window as any).V2BOARD_CONFIG?.LOGIN_PAGE?.HYPERSPEED_PRESET ||
    (window as any).V2BOARD_CONFIG?.HYPERSPEED_PRESET ||
    (window as any).V2BOARD_CONFIG?.LOGIN_LOGO?.HYPERSPEED_PRESET ||
    'cyberpunk'
  ).trim().toLowerCase()
)

// Hyperspeed 预设映射（同时兼容语义名、官方预设名 one~six 与数字 1~6）
const hyperspeedPresetMap: Record<string, keyof typeof hyperspeedPresets> = {
  cyberpunk: 'one',
  one: 'one',
  '1': 'one',
  akira: 'two',
  two: 'two',
  '2': 'two',
  golden: 'three',
  three: 'three',
  '3': 'three',
  split: 'four',
  four: 'four',
  '4': 'four',
  highway: 'five',
  five: 'five',
  '5': 'five',
  deep: 'six',
  six: 'six',
  '6': 'six'
}

// 获取当前 Hyperspeed 预设键与配置
const resolvedHyperspeedPreset = computed(() => {
  return hyperspeedPresetMap[hyperspeedPreset.value] || 'one'
})

const currentHyperspeedOptions = computed(() => {
  return hyperspeedPresets[resolvedHyperspeedPreset.value] || hyperspeedPresets.one
})

// 登录组件专属皮肤标识（自动跟随 BACKGROUND_TYPE）
const loginSkinName = computed(() => {
  if (isInteractiveEffectBackground.value) {
    return loginBackgroundType.value
  }
  if (
    ['custom', 'image', 'image-api', 'video', 'video-api'].includes(loginBackgroundType.value) &&
    Boolean(customBackgroundUrl.value)
  ) {
    return 'custom'
  }
  return 'default'
})

const loginSkinClass = computed(() => {
  if (isInteractiveEffectBackground.value) {
    return ['login-skin--themed', `login-skin--${loginSkinName.value}`]
  }
  return [`login-skin--${loginSkinName.value}`]
})

// 同步当前登录皮肤到 body，使 Teleport 到 body 的语言/主题/邮箱后缀下拉菜单实时跟随换肤
const syncBodyLoginSkin = () => {
  if (typeof document === 'undefined') return
  document.body.dataset.loginSkin = loginSkinName.value
  if (loginSkinName.value === 'hyperspeed') {
    document.body.dataset.hyperspeedPreset = resolvedHyperspeedPreset.value
  } else {
    delete document.body.dataset.hyperspeedPreset
  }
}

watch([loginSkinName, resolvedHyperspeedPreset], syncBodyLoginSkin, { immediate: true })

onUnmounted(() => {
  if (typeof document === 'undefined') return
  delete document.body.dataset.loginSkin
  delete document.body.dataset.hyperspeedPreset
})

// 从API获取背景URL（自动识别常见API格式）
const fetchBackgroundFromApi = async (url: string): Promise<string> => {
  if (!url) return ''

  try {
    // 检查是否是已知的JSON API
    const isJsonApi = url.includes('bing.com/HPImageArchive') ||
                      url.includes('api.unsplash.com') ||
                      url.includes('unsplash.com/photos')

    if (isJsonApi) {
      // JSON API - 自动识别格式
      const response = await fetch(url)
      const data = await response.json()

      // Bing壁纸API
      if (url.includes('bing.com')) {
        const imageUrl = data.images?.[0]?.url
        if (imageUrl) {
          return imageUrl.startsWith('/') ? `https://www.bing.com${imageUrl}` : imageUrl
        }
      }

      // Unsplash API
      if (url.includes('unsplash.com')) {
        if (data.urls?.full) {
          return data.urls.full
        }
        if (data.urls?.regular) {
          return data.urls.regular
        }
      }

      // 通用JSON格式：查找常见的图片/视频字段
      const possibleFields = ['url', 'image', 'picture', 'photo', 'video', 'src', 'link']
      for (const field of possibleFields) {
        if (data[field]) {
          return data[field]
        }
      }
    } else {
      // 直接返回URL（可能是直接的图片/视频链接）
      return url
    }

    return ''
  } catch (error) {
    console.error('获取API背景失败:', error)
    return ''
  }
}

// 加载自定义背景
const loadCustomBackground = async () => {
  const globalCfg = (window as any).V2BOARD_CONFIG
  const bgUrl = String(
    (isDirectBgUrl ? rawBackgroundType : '') ||
    globalCfg?.LOGIN_PAGE?.BACKGROUND_IMAGE ||
    globalCfg?.LOGIN_PAGE?.BACKGROUND_URL ||
    globalCfg?.LOGIN_LOGO?.LOGIN_BACKGROUND_URL ||
    ''
  ).trim()

  if (!bgUrl) return

  // 自定义图片背景：自动支持直链图片、本地路径及常见壁纸 API
  if (['custom', 'image', 'image-api', 'video-api'].includes(loginBackgroundType.value)) {
    customBackgroundUrl.value = await fetchBackgroundFromApi(bgUrl)
  } else if (loginBackgroundType.value === 'video') {
    customBackgroundUrl.value = bgUrl
  }
}

// 组件挂载时加载背景
onMounted(() => {
  loadCustomBackground()
})



// Logo错误处理
const handleLogoError = (event: Event) => {
  const img = event.target as HTMLImageElement
  // 使用默认SVG
  img.src = '/world-two.svg'
}

// 验证码配置（优先使用本地配置；本地 SERVICE 为 none 时自动跟随后端 V2Board/Xboard 配置）
const captchaConfig = computed(() => {
  const resolved = resolveCaptchaConfig()
  const service = resolved.SERVICE || 'none'
  const hasKey =
    (service === 'turnstile' && Boolean(resolved.TURNSTILE?.SITE_KEY)) ||
    ((service === 'recaptcha' || service === 'recaptcha-v3') && Boolean(resolved.RECAPTCHA?.SITE_KEY))

  return {
    service,
    source: resolved.SOURCE,
    register: {
      enabled: Boolean(resolved.PAGES?.REGISTER),
      hasAny: hasKey && Boolean(resolved.PAGES?.REGISTER)
    },
    login: {
      enabled: Boolean(resolved.PAGES?.LOGIN),
      hasAny: hasKey && Boolean(resolved.PAGES?.LOGIN)
    },
    pageEnabled: hasKey && (Boolean(resolved.PAGES?.LOGIN) || Boolean(resolved.PAGES?.REGISTER))
  }
})

// 注册验证码事件处理
const onRegisterCaptchaVerified = (token: string, type: string) => {
  console.log('注册验证码验证成功:', token, type)
  registerCaptchaToken.value = token
  registerCaptchaType.value = type
}

const onRegisterCaptchaExpired = () => {
  console.log('注册验证码已过期')
  registerCaptchaToken.value = ''
  registerCaptchaType.value = ''
}

const onRegisterCaptchaError = (error: string) => {
  console.error('注册验证码错误:', error)
  registerCaptchaToken.value = ''
  registerCaptchaType.value = ''
}

// 登录验证码事件处理
const onLoginCaptchaVerified = (token: string, type: string) => {
  console.log('登录验证码验证成功:', token, type)
  loginCaptchaToken.value = token
  loginCaptchaType.value = type
}

const onLoginCaptchaExpired = () => {
  console.log('登录验证码已过期')
  loginCaptchaToken.value = ''
  loginCaptchaType.value = ''
}

const onLoginCaptchaError = (error: string) => {
  console.error('登录验证码错误:', error)
  loginCaptchaToken.value = ''
  loginCaptchaType.value = ''
}

// 弹窗处理函数
const handleLoginPopupClose = () => {
  showLoginPopup.value = false

  // 如果配置了只显示一次，则记录到sessionStorage（会话级别）
  if (loginPopupConfig.value.showOnce) {
    const storageKey = 'v2board_login_popup_shown'
    sessionStorage.setItem(storageKey, 'true')
    console.log('弹窗状态已保存到sessionStorage（关闭浏览器后会重新显示）')
  }
}

// 检查是否应该显示弹窗
const checkShouldShowPopup = () => {
  if (!loginPopupConfig.value.enabled) {
    return false
  }

  // 如果配置了只显示一次，检查sessionStorage
  if (loginPopupConfig.value.showOnce) {
    const storageKey = 'v2board_login_popup_shown'
    const hasShown = sessionStorage.getItem(storageKey) === 'true'
    console.log('检查sessionStorage中的弹窗状态:', hasShown)

    if (hasShown) {
      return false
    }
  }

  return true
}

// 初始化弹窗显示
const initializePopup = () => {
  if (checkShouldShowPopup()) {
    // 延迟显示弹窗，确保页面加载完成
    setTimeout(() => {
      showLoginPopup.value = true

      // 如果配置了自动关闭，设置定时器
      if (loginPopupConfig.value.autoClose > 0) {
        setTimeout(() => {
          if (showLoginPopup.value) {
            handleLoginPopupClose()
          }
        }, loginPopupConfig.value.autoClose * 1000)
      }
    }, 500)
  }
}

// 获取弹窗图标
const getPopupIcon = () => {
  const type = loginPopupConfig.value.type
  switch (type) {
    case 'success':
      return '✓'
    case 'warning':
      return '⚠'
    case 'purchase':
      return '🛒'
    case 'info':
    default:
      return 'ℹ'
  }
}

// 获取弹窗图标样式类
const getPopupIconClass = () => {
  const type = loginPopupConfig.value.type
  switch (type) {
    case 'success':
      return 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400'
    case 'warning':
      return 'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400'
    case 'purchase':
      return 'bg-cyan-100 text-cyan-600 dark:bg-cyan-900 dark:text-cyan-400'
    case 'info':
    default:
      return 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400'
  }
}

// 路由和认证
const router = useRouter()
const authStore = useAuthStore()

// 多语言
const { tString, currentLocale } = useGlobalI18n()

// 全局右上角 Toast 气泡提示
const toast = useToast()
const showSuccess = (msg: string) => toast.success(msg)
const showError = (msg: string) => toast.error(msg)
const forgotMessage = toast

// 响应式数据
const isLoading = ref(false)

// 路由与 URL 邀请码读取（兼容 ?code= 与 ?invite_code=）
const route = useRoute()
const readRouteInviteCode = () => {
  const raw = route.query.code ?? route.query.invite_code
  const value = Array.isArray(raw) ? raw[0] : raw
  return typeof value === 'string' ? value.trim() : ''
}

// 选项卡激活值（默认login），支持通过 ?tab=register 或携带邀请码自动切换到注册 Tab
const activeTab = ref<string>(
  (route.query.tab as string) === 'register' ||
  (Boolean(readRouteInviteCode()) && (route.query.tab as string) !== 'login')
    ? 'register'
    : 'login'
)

// 监听路由变化，保持 Tabs 与 ?tab / ?code 同步
watch(
  () => [route.query.tab, route.query.code, route.query.invite_code],
  ([tab]) => {
    const inviteCode = readRouteInviteCode()
    if (inviteCode) {
      registerForm.inviteCode = inviteCode
    }
    if (tab === 'register' || (inviteCode && tab !== 'login')) {
      activeTab.value = 'register'
    } else if (tab === 'login' || tab == null) {
      activeTab.value = 'login'
    }
  }
)

// 切换登录/注册 Tab 时自动收起邮箱后缀下拉菜单
watch(activeTab, () => {
  isSuffixDropdownOpen.value = false
})


// 服务条款配置
const termsConfig = ref({
  enabled: true, // 默认启用
  agreementText: '注册即代表同意',
  linkText: '服务条款',
  linkColor: '#007AFF',
  title: '服务条款',
  content: '<p>服务条款内容</p>'
})

// 服务条款模态框
const showTermsModal = ref(false)

// 登录页面弹窗配置（仅从配置读取开关、标题和内容，其余使用内置默认行为）
const loginPopupConfig = ref({
  enabled: (window as any).V2BOARD_CONFIG?.LOGIN_POPUP?.ENABLED ?? false,
  title: (window as any).V2BOARD_CONFIG?.LOGIN_POPUP?.TITLE || '提示',
  content: (window as any).V2BOARD_CONFIG?.LOGIN_POPUP?.CONTENT || '',
  type: 'info',
  showOnce: true,
  buttonText: '我已了解',
  autoClose: 0
})

// 弹窗显示状态
const showLoginPopup = ref(false)

// 验证码相关
const registerCaptchaRef = ref()
const registerCaptchaToken = ref('')
const registerCaptchaType = ref('')
const loginCaptchaRef = ref()
const loginCaptchaToken = ref('')
const loginCaptchaType = ref('')

// 忘记密码相关
const showForgotPassword = ref(false)
const forgotPasswordLoading = ref(false)
const forgotForm = reactive({
  email: '',
  password: '',
  confirmPassword: '',
  emailCode: ''
})

// 后端配置
const backendConfig = ref({
  email_whitelist_suffix: null as string[] | null,
  is_email_verify: false,
  is_invite_force: false,
  is_login_email_code: false
})

// 注册邮箱验证码相关
const registerEmailCodeSending = ref(false)
const registerEmailCodeCountdown = ref(0)

// 忘记密码验证码相关
const forgotEmailCodeSending = ref(false)
const forgotEmailCodeCountdown = ref(0)
const canSendForgotEmailCode = computed(() => {
  return forgotForm.email && forgotEmailCodeCountdown.value === 0
})

// 是否可以发送注册邮箱验证码
const canSendRegisterEmailCode = computed(() => {
  if (registerEmailCodeCountdown.value > 0) {
    return false
  }

  const hasWhitelist = backendConfig.value?.email_whitelist_suffix && backendConfig.value.email_whitelist_suffix.length > 0

  if (hasWhitelist) {
    const hasPrefix = registerForm.emailPrefix && registerForm.emailPrefix.trim().length > 0
    const hasSuffix = registerForm.emailSuffix && registerForm.emailSuffix.length > 0
    return hasPrefix && hasSuffix
  } else {
    const hasEmail = registerForm.email && registerForm.email.includes('@')
    return hasEmail
  }
})





// 发送注册邮箱验证码
const sendRegisterEmailCode = async () => {
  if (!canSendRegisterEmailCode.value || registerEmailCodeSending.value) return

  const hasWhitelist = backendConfig.value?.email_whitelist_suffix && backendConfig.value.email_whitelist_suffix.length > 0
  const email = hasWhitelist
    ? `${registerForm.emailPrefix}${registerForm.emailSuffix}`
    : registerForm.email

  if (!email) {
    showError('请先输入邮箱地址')
    return
  }

  // 验证邮箱格式
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    showError('请输入有效的邮箱地址')
    return
  }

  try {
    registerEmailCodeSending.value = true

    // 调用发送验证码API（注册场景，检查邮箱不能已存在）
    await apiClient.sendEmailCode({
      email,
      isforget: 0  // 0表示注册场景，如果邮箱已存在会报错
    })

    showSuccess('验证码已发送到您的邮箱')

    // 开始倒计时
    registerEmailCodeCountdown.value = 60
    const timer = setInterval(() => {
      registerEmailCodeCountdown.value--
      if (registerEmailCodeCountdown.value <= 0) {
        clearInterval(timer)
      }
    }, 1000)

  } catch (error: any) {
    if (error?.code === 'CAPTCHA_CANCELLED') return
    console.error('发送注册验证码失败:', error)
    showError(extractBackendErrorMessage(error, '发送验证码失败，请稍后重试'))
  } finally {
    registerEmailCodeSending.value = false
  }
}

// 发送忘记密码验证码
const sendForgotEmailCode = async () => {
  if (!canSendForgotEmailCode.value || forgotEmailCodeSending.value) return

  // 邮箱格式检查
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(forgotForm.email)) {
    forgotMessage.error('请输入有效的邮箱地址')
    return
  }

  try {
    forgotEmailCodeSending.value = true

    // 调用发送验证码API（忘记密码场景，检查邮箱必须已存在）
    await apiClient.sendEmailCode({
      email: forgotForm.email,
      isforget: 1  // 1表示忘记密码场景，如果邮箱不存在会报错
    })

    forgotMessage.success('验证码已发送到您的邮箱')

    // 开始倒计时
    forgotEmailCodeCountdown.value = 60
    const timer = setInterval(() => {
      forgotEmailCodeCountdown.value--
      if (forgotEmailCodeCountdown.value <= 0) {
        clearInterval(timer)
      }
    }, 1000)

  } catch (error: any) {
    if (error?.code === 'CAPTCHA_CANCELLED') return
    console.error('发送忘记密码验证码失败:', error)
    forgotMessage.error(extractBackendErrorMessage(error, '发送验证码失败，请稍后重试'))
  } finally {
    forgotEmailCodeSending.value = false
  }
}

// 处理忘记密码
const handleForgotPassword = async () => {
  // 前端基础检查
  if (!forgotForm.email.trim()) {
    forgotMessage.error('请输入邮箱地址')
    return
  }

  if (!forgotForm.password.trim()) {
    forgotMessage.error('请输入新密码')
    return
  }

  if (!forgotForm.confirmPassword.trim()) {
    forgotMessage.error('请确认新密码')
    return
  }

  if (!forgotForm.emailCode.trim()) {
    forgotMessage.error('请输入邮箱验证码')
    return
  }

  // 邮箱格式检查
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(forgotForm.email)) {
    forgotMessage.error('请输入有效的邮箱地址')
    return
  }

  // 密码长度检查
  if (forgotForm.password.length < 8) {
    forgotMessage.error('密码长度不能少于8位')
    return
  }

  // 确认密码检查
  if (forgotForm.password !== forgotForm.confirmPassword) {
    forgotMessage.error('两次输入的密码不一致')
    return
  }

  try {
    forgotPasswordLoading.value = true

    await apiClient.forgetPassword({
      email: forgotForm.email,
      password: forgotForm.password,
      email_code: forgotForm.emailCode
    })

    forgotMessage.success('密码重置成功，请使用新密码登录')

    // 延迟关闭模态框，让用户看到成功提示
    setTimeout(() => {
      showForgotPassword.value = false
      forgotForm.email = ''
      forgotForm.password = ''
      forgotForm.confirmPassword = ''
      forgotForm.emailCode = ''
      forgotEmailCodeCountdown.value = 0
    }, 1500)

  } catch (error: any) {
    if (error?.code === 'CAPTCHA_CANCELLED') return
    console.error('重置密码失败:', error)
    forgotMessage.error(extractBackendErrorMessage(error, '重置密码失败，请稍后重试'))
  } finally {
    forgotPasswordLoading.value = false
  }
}

const REMEMBER_EMAIL_KEY = 'v2board_remember_email'

const readRememberedEmail = (): string => {
  try {
    return (localStorage.getItem(REMEMBER_EMAIL_KEY) || '').trim()
  } catch {
    return ''
  }
}

const rememberedEmail = readRememberedEmail()

const loginForm = reactive({
  email: rememberedEmail,
  password: '',
  emailCode: '',
  remember: true
})

// 登录方式：密码 / 邮箱验证码
const loginMode = ref<'password' | 'code'>('password')
const loginCodeSending = ref(false)
const loginCodeCountdown = ref(0)

const sendLoginCode = async () => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(loginForm.email)) {
    showError('请输入有效的邮箱地址')
    return
  }
  try {
    loginCodeSending.value = true
    await apiClient.sendLoginEmailCode(loginForm.email.trim())
    showSuccess('验证码已发送到您的邮箱')
    loginCodeCountdown.value = 60
    const timer = setInterval(() => {
      loginCodeCountdown.value--
      if (loginCodeCountdown.value <= 0) clearInterval(timer)
    }, 1000)
  } catch (error: any) {
    if (error?.code === 'CAPTCHA_CANCELLED') return
    showError(extractBackendErrorMessage(error, '发送验证码失败，请稍后重试'))
  } finally {
    loginCodeSending.value = false
  }
}

const handleCodeLogin = async () => {
  if (!loginForm.email || !/^\d{6}$/.test(loginForm.emailCode.trim())) {
    showError('请填写邮箱并输入 6 位验证码')
    return
  }
  isLoading.value = true
  try {
    const data = await apiClient.loginWithEmailCode(loginForm.email.trim(), loginForm.emailCode.trim())
    await authStore.setAuthData(data, loginForm.remember)
    showSuccess('登录成功！正在跳转...')
    setTimeout(() => router.replace('/dashboard'), 300)
  } catch (error: any) {
    if (error?.code === 'CAPTCHA_CANCELLED') return
    showError(extractBackendErrorMessage(error, '登录失败，请检查验证码'))
  } finally {
    isLoading.value = false
  }
}

const registerForm = reactive({
  email: '',
  emailPrefix: '',
  emailSuffix: '@gmail.com',
  password: '',
  confirmPassword: '',
  inviteCode: readRouteInviteCode(),
  emailCode: '',
  agreeTerms: false
})

// 登录处理
const handleLogin = async () => {
  if (loginMode.value === 'code') {
    return handleCodeLogin()
  }
  if (!loginForm.email || !loginForm.password) {
    showError('请填写完整的登录信息')
    return
  }

  // 验证码检查（reCAPTCHA v3 自动无感获取 token）
  if (captchaConfig.value.login.hasAny) {
    if (captchaConfig.value.service === 'recaptcha-v3' && loginCaptchaRef.value?.execute) {
      try {
        const res = await loginCaptchaRef.value.execute('login')
        loginCaptchaToken.value = res.token
        loginCaptchaType.value = res.type
      } catch (_err) {
        showError('验证码加载失败，请重试')
        return
      }
    }
    if (!loginCaptchaToken.value) {
      showError('请完成验证码验证后再登录')
      return
    }
  }

  isLoading.value = true

  try {
    // 准备登录数据
    const loginData: any = {
      email: loginForm.email,
      password: loginForm.password,
      remember: loginForm.remember
    }

    // 根据生效的验证码来源与类型映射对应提交字段
    if (loginCaptchaToken.value && loginCaptchaType.value) {
      const fieldName = getCaptchaRequestField(loginCaptchaType.value)
      loginData[fieldName] = loginCaptchaToken.value
    }

    // 调用真实的登录 API
    await authStore.login(loginData)

    // 勾选“记住我”时仅持久化邮箱（不保存明文密码），取消勾选则清除已记住邮箱
    try {
      if (loginForm.remember) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, loginForm.email.trim())
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY)
      }
    } catch {
      // 忽略存储受限异常
    }

    // 登录成功后的处理
    showSuccess('登录成功！正在跳转...')

    // 跳转到用户仪表板
    setTimeout(() => {
      router.replace('/dashboard')
    }, 300)

  } catch (error: any) {
    if (error?.code === 'CAPTCHA_CANCELLED') return
    console.error('登录失败:', error)
    if (captchaConfig.value.login.hasAny && loginCaptchaRef.value) {
      loginCaptchaRef.value.reset()
      loginCaptchaToken.value = ''
      loginCaptchaType.value = ''
    }
    showError(extractBackendErrorMessage(error, '登录失败，请检查您的账户信息'))
  } finally {
    isLoading.value = false
  }
}

// 注册处理
const handleRegister = async () => {
  // 前端基础检查 - 邮箱
  const hasWhitelist = backendConfig.value?.email_whitelist_suffix && backendConfig.value.email_whitelist_suffix.length > 0

  if (hasWhitelist) {
    // 白名单模式：检查前缀和后缀
    if (!registerForm.emailPrefix || !registerForm.emailPrefix.trim()) {
      showError('请输入邮箱用户名')
      return
    }
    if (!registerForm.emailSuffix) {
      showError('请选择邮箱域名')
      return
    }
  } else {
    // 普通模式：检查完整邮箱
    if (!registerForm.email.trim()) {
      showError('请输入邮箱地址')
      return
    }
  }

  if (!registerForm.password.trim()) {
    showError('请输入密码')
    return
  }

  if (!registerForm.confirmPassword.trim()) {
    showError('请确认密码')
    return
  }

  // 邮箱格式检查
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const emailToCheck = hasWhitelist
    ? `${registerForm.emailPrefix}${registerForm.emailSuffix}`
    : registerForm.email

  if (!emailRegex.test(emailToCheck)) {
    showError('请输入有效的邮箱地址')
    return
  }

  // 密码长度检查
  if (registerForm.password.length < 8) {
    showError('密码长度不能少于8位')
    return
  }

  // 确认密码检查
  if (registerForm.password !== registerForm.confirmPassword) {
    showError('两次密码输入不一致')
    return
  }

  // 邮箱验证码检查
  if (backendConfig.value?.is_email_verify && !registerForm.emailCode.trim()) {
    showError('请输入邮箱验证码')
    return
  }

  if (termsConfig.value.enabled && !registerForm.agreeTerms) {
    showError('请先同意服务条款')
    return
  }

  // 验证码检查（reCAPTCHA v3 自动无感获取 token）
  if (captchaConfig.value.register.hasAny) {
    if (captchaConfig.value.service === 'recaptcha-v3' && registerCaptchaRef.value?.execute) {
      try {
        const res = await registerCaptchaRef.value.execute('register')
        registerCaptchaToken.value = res.token
        registerCaptchaType.value = res.type
      } catch (_err) {
        showError('验证码加载失败，请重试')
        return
      }
    }
    if (!registerCaptchaToken.value) {
      showError('请完成验证码验证后再注册')
      return
    }
  }

  isLoading.value = true

  try {
    // 准备注册数据
    const finalEmail = hasWhitelist
      ? `${registerForm.emailPrefix}${registerForm.emailSuffix}`
      : registerForm.email

    const registerData: any = {
      email: finalEmail,
      password: registerForm.password,
      ...(registerForm.inviteCode && { invite_code: registerForm.inviteCode }),
      ...(backendConfig.value?.is_email_verify && registerForm.emailCode && { email_code: registerForm.emailCode })
    }

    // 根据生效的验证码来源与类型映射对应提交字段
    if (registerCaptchaToken.value && registerCaptchaType.value) {
      const fieldName = getCaptchaRequestField(registerCaptchaType.value)
      registerData[fieldName] = registerCaptchaToken.value
    }

    // 执行注册（后端会直接返回认证数据）
    const response = await apiClient.register(registerData)

    // 使用注册返回的认证数据设置用户状态
    if (response.data) {
      await authStore.setAuthData(response.data)

      // 显示注册成功消息
      showSuccess('注册成功！正在跳转到仪表板...')

      // 直接跳转到仪表板
      setTimeout(() => {
        router.push('/dashboard')
      }, 1000)
    } else {
      // 如果没有返回认证数据，跳转到登录页面
      showSuccess('注册成功！请切换到登录标签页登录您的账户')

      // 清空注册表单
      setTimeout(() => {
        Object.assign(registerForm, {
          email: '',
          emailPrefix: '',
          password: '',
          confirmPassword: '',
          inviteCode: '',
          emailCode: '',
          agreeTerms: false
        })
      }, 1500)
    }

  } catch (error: any) {
    if (error?.code === 'CAPTCHA_CANCELLED') return
    console.error('注册失败:', error)

    // 重置验证码
    if (captchaConfig.value.register.hasAny && registerCaptchaRef.value) {
      registerCaptchaRef.value.reset()
      registerCaptchaToken.value = ''
      registerCaptchaType.value = ''
    }

    showError(extractBackendErrorMessage(error, '注册失败，请稍后重试'))
  } finally {
    isLoading.value = false
  }
}

// 获取后端配置
const loadBackendConfig = async () => {
  try {
    const configData = await apiClient.getConfig()

    // 若本地 CAPTCHA.SERVICE 为 none，自动同步后端（V2Board/Xboard）下发的验证码配置
    applyBackendCaptchaConfig(configData)

    backendConfig.value = {
      email_whitelist_suffix: Array.isArray(configData.email_whitelist_suffix) && configData.email_whitelist_suffix.length > 0
        ? configData.email_whitelist_suffix
        : null,
      is_email_verify: Boolean(configData.is_email_verify),
      is_invite_force: Boolean(configData.is_invite_force),
      is_login_email_code: Boolean(configData.is_login_email_code)
    }

    // 加载服务条款配置（优先顶层 TERMS_OF_SERVICE，向后兼容旧位置）
    const windowConfig = (window as any).V2BOARD_CONFIG?.TERMS_OF_SERVICE || (window as any).V2BOARD_CONFIG?.LOGIN_LOGO?.TERMS_OF_SERVICE
    if (windowConfig?.CONTENT) {
      termsConfig.value = {
        enabled: windowConfig.ENABLED ?? true,
        agreementText: '注册即代表同意',
        linkText: '服务条款',
        linkColor: '#2f9e88',
        title: windowConfig.TITLE || '服务条款',
        content: windowConfig.CONTENT
      }
    }

    // 确保所有后缀都包含@符号
    if (backendConfig.value.email_whitelist_suffix) {
      backendConfig.value.email_whitelist_suffix = backendConfig.value.email_whitelist_suffix.map(suffix => {
        return suffix.startsWith('@') ? suffix : `@${suffix}`
      })
    }

    // 如果启用了邮箱白名单，设置默认的邮箱后缀
    if (backendConfig.value.email_whitelist_suffix && backendConfig.value.email_whitelist_suffix.length > 0) {
      registerForm.emailSuffix = backendConfig.value.email_whitelist_suffix[0]
    }

    console.log('后端配置加载完成:', backendConfig.value)
    console.log('服务条款配置:', termsConfig.value)
  } catch (error) {
    console.error('获取后端配置失败:', error)
  }
}

// 初始化
// 快速登录链接 ?verify=xxx
const tryTokenLogin = async () => {
  const raw = route.query.verify
  const verify = Array.isArray(raw) ? raw[0] : raw
  if (!verify || typeof verify !== 'string') return
  try {
    isLoading.value = true
    const data = await apiClient.token2Login(verify)
    await authStore.setAuthData(data, true)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : 'dashboard'
    router.replace('/' + redirect.replace(/^\/+/, ''))
  } catch (error: any) {
    showError(extractBackendErrorMessage(error, '快速登录链接已失效，请重新登录'))
  } finally {
    isLoading.value = false
  }
}
onMounted(async () => {
  console.log('开始获取后端配置...')
  await loadBackendConfig()
  console.log('配置获取完成，当前配置:', backendConfig.value)

  // 邀请链接访问统计
  const inviteFromUrl = readRouteInviteCode()
  if (inviteFromUrl) apiClient.reportInvitePv(inviteFromUrl)

  tryTokenLogin()

  // 初始化弹窗
  initializePopup()
})
</script>

<style>
/* 与登录后 Dashboard 一致的淡雅蓝灰 + 薄荷绿玻璃拟态主题（全部限定在 login-* 命名空间，兼容 reka-ui Portal/Tabs） */
.login-theme {
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, 'PingFang SC', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.login-card-controls {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 8px;
}

.login-card-controls .language-trigger,
.login-card-controls .theme-toggle-trigger {
  width: 34px !important;
  height: 34px !important;
  min-width: 34px !important;
  min-height: 34px !important;
  padding: 0 !important;
  border-radius: 10px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  box-sizing: border-box !important;
}

.login-card-controls .language-trigger-icon,
.login-card-controls .theme-toggle-trigger svg {
  width: 16px !important;
  height: 16px !important;
}

@media (max-width: 640px) {
  .login-card-controls {
    top: 12px;
    right: 12px;
  }
}

.login-mint-bg {
  background: linear-gradient(
    135deg,
    #f6f9fc 0%,
    #eef3f8 35%,
    #ebf6f3 70%,
    #f5f7fa 100%
  );
}

.login-ambient-orbs {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}

.login-orb {
  position: absolute;
  border-radius: 9999px;
  filter: blur(80px);
  opacity: 0.55;
}

.login-orb-1 {
  width: 420px;
  height: 420px;
  top: -120px;
  right: -80px;
  background: radial-gradient(circle, rgba(102, 201, 179, 0.34) 0%, rgba(132, 210, 193, 0) 70%);
}

.login-orb-2 {
  width: 380px;
  height: 380px;
  bottom: -120px;
  left: -80px;
  background: radial-gradient(circle, rgba(132, 210, 193, 0.28) 0%, rgba(170, 224, 213, 0) 70%);
}

/* 主卡片：沿用 Dashboard 的柔和圆角与玻璃拟态 */
.login-glass-card {
  position: relative;
  border-radius: 24px !important;
  background: linear-gradient(
    145deg,
    rgba(255, 255, 255, 0.95) 0%,
    rgba(248, 250, 252, 0.92) 100%
  ) !important;
  backdrop-filter: blur(24px) saturate(130%);
  -webkit-backdrop-filter: blur(24px) saturate(130%);
  border: 1px solid rgba(255, 255, 255, 0.9) !important;
  box-shadow:
    0 20px 50px rgba(15, 23, 42, 0.08),
    0 6px 18px rgba(102, 201, 179, 0.10),
    inset 0 1px 0 rgba(255, 255, 255, 0.95) !important;
}

.login-brand-lockup-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin: -2px 0 4px;
}

.login-brand-mark {
  width: 72px;
  height: 72px;
  object-fit: contain;
  display: block;
  border-radius: 18px;
  filter: drop-shadow(0 8px 18px rgba(0, 95, 99, 0.12));
}

.login-brand-name {
  margin-top: 0;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.18em;
  color: #0f172a;
  line-height: 1.1;
}

:global(html.dark) .login-brand-name {
  color: #f1f5f9;
}

/* 品牌标题 */
.login-brand-title {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.2;
  background: linear-gradient(135deg, #1d1d1f 0%, #424245 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* iOS 风格分段 Tab（独立白色滑块缓慢平滑移动） */
.login-tabs-list {
  position: relative;
  height: 44px !important;
  padding: 4px !important;
  border-radius: 14px !important;
  background: rgba(241, 245, 249, 0.95) !important;
  border: 1px solid rgba(226, 232, 240, 0.85);
}

.login-tab-slider {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 4px;
  width: calc(50% - 4px);
  border-radius: 10px;
  background: #ffffff;
  box-shadow:
    0 2px 10px rgba(15, 23, 42, 0.08),
    0 1px 3px rgba(102, 201, 179, 0.14);
  transform: translateX(0);
  transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
  pointer-events: none;
  z-index: 0;
}

.login-tab-slider.is-register {
  transform: translateX(100%);
}

.login-tab-trigger {
  position: relative;
  z-index: 1;
  height: 100% !important;
  border: none !important;
  outline: none !important;
  border-radius: 10px !important;
  font-size: 14px !important;
  font-weight: 500 !important;
  color: #64748b !important;
  background: transparent !important;
  box-shadow: none !important;
  transition: color 0.35s ease, font-weight 0.2s ease !important;
  cursor: pointer;
}

.login-tab-trigger:hover {
  color: #334155 !important;
}

.login-tab-trigger:focus,
.login-tab-trigger:focus-visible {
  border: none !important;
  outline: none !important;
  box-shadow: none !important;
}

.login-tab-trigger[data-state='active'] {
  border: none !important;
  outline: none !important;
  background: transparent !important;
  color: #1d1d1f !important;
  font-weight: 600 !important;
  box-shadow: none !important;
}

.login-tab-panel[data-state='active'] {
  animation: loginTabFadeIn 0.36s cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes loginTabFadeIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 表单标签与输入框 */
.login-field-label {
  display: block;
  font-size: 13px !important;
  font-weight: 500 !important;
  color: #334155 !important;
}

.login-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.login-input-icon {
  position: absolute;
  left: 13px;
  width: 16px;
  height: 16px;
  color: #94a3b8;
  pointer-events: none;
  transition: color 0.2s ease;
  z-index: 1;
}

.login-input-wrap:focus-within .login-input-icon {
  color: #45b39c;
}

.login-input {
  height: 44px !important;
  border-radius: 12px !important;
  background-color: rgba(248, 250, 252, 0.85) !important;
  border: 1px solid rgba(203, 213, 225, 0.85) !important;
  color: #1d1d1f !important;
  font-size: 14px !important;
  box-shadow: none !important;
  transition: all 0.2s ease !important;
}

.login-input::placeholder {
  color: #94a3b8 !important;
}

.login-input:hover:not(:disabled) {
  border-color: rgba(148, 163, 184, 0.9) !important;
}

.login-input:focus-visible {
  background-color: #ffffff !important;
  border-color: #66c9b3 !important;
  box-shadow: 0 0 0 3px rgba(102, 201, 179, 0.20) !important;
}

.login-input-with-icon {
  padding-left: 38px !important;
}

.login-input-with-action {
  padding-right: 40px !important;
}

.login-password-toggle {
  position: absolute;
  right: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  transition: color 0.2s ease, background-color 0.2s ease;
}

.login-password-toggle:hover {
  color: #475569;
  background-color: rgba(148, 163, 184, 0.12);
}

/* 邮箱白名单组合输入框 */
.login-email-combo {
  border-radius: 12px;
  border: 1px solid rgba(203, 213, 225, 0.85);
  background-color: rgba(248, 250, 252, 0.85);
  transition: all 0.2s ease;
}

.login-email-combo:focus-within,
.login-email-combo.is-open {
  background-color: #ffffff;
  border-color: #66c9b3;
  box-shadow: 0 0 0 3px rgba(102, 201, 179, 0.20);
}

.login-combo-input {
  background-color: transparent !important;
  border: none !important;
  box-shadow: none !important;
  color: #1d1d1f !important;
  font-size: 14px !important;
}

.login-combo-input::placeholder {
  color: #94a3b8 !important;
}

/* 主题风格邮箱后缀触发器与下拉面板 */
.login-suffix-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  min-width: 122px;
  max-width: 156px;
  padding: 0 12px;
  border: none;
  outline: none;
  background: transparent;
  color: #334155;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.login-suffix-trigger:hover:not(:disabled) {
  background-color: rgba(102, 201, 179, 0.08);
  color: #1d1d1f;
}

.login-suffix-trigger:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.login-suffix-chevron {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  color: #94a3b8;
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), color 0.2s ease;
}

.login-suffix-chevron.is-rotated {
  transform: rotate(180deg);
  color: #43b39c;
}

.login-suffix-menu {
  position: fixed;
  z-index: 2000;
  padding: 6px;
  max-height: 240px;
  overflow-y: auto;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(20px) saturate(130%);
  -webkit-backdrop-filter: blur(20px) saturate(130%);
  border: 1px solid rgba(226, 232, 240, 0.95);
  box-shadow:
    0 16px 36px rgba(15, 23, 42, 0.12),
    0 4px 12px rgba(102, 201, 179, 0.12);
}

.login-suffix-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 8px 10px;
  border: none;
  border-radius: 9px;
  background: transparent;
  color: #334155;
  font-size: 14px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.login-suffix-option:hover {
  background: rgba(102, 201, 179, 0.12);
  color: #1d1d1f;
}

.login-suffix-option.is-selected {
  background: rgba(102, 201, 179, 0.16);
  color: #1f8a75;
  font-weight: 600;
}

.login-dropdown-fade-enter-active,
.login-dropdown-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  transform-origin: top right;
}

.login-dropdown-fade-enter-from,
.login-dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.97);
}

/* 链接 */
.login-link {
  color: #2f9e88 !important;
  text-decoration: none !important;
  transition: color 0.2s ease;
}

.login-link:hover {
  color: #1f7f6c !important;
  text-decoration: underline !important;
  text-underline-offset: 3px;
}

/* 薄荷绿主按钮（与 buttons.scss / Dashboard 一脉相承） */
.login-primary-btn {
  height: 44px !important;
  border-radius: 12px !important;
  border: none !important;
  font-size: 15px !important;
  font-weight: 600 !important;
  letter-spacing: 0.01em;
  color: #ffffff !important;
  background: linear-gradient(135deg, #43b39c 0%, #66c9b3 60%, #7ad3bf 100%) !important;
  box-shadow:
    0 6px 18px rgba(82, 183, 161, 0.30),
    inset 0 1px 0 rgba(255, 255, 255, 0.25) !important;
  transition: all 0.22s cubic-bezier(0.25, 0.46, 0.45, 0.94) !important;
  cursor: pointer;
}

.login-primary-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #39a38d 0%, #58bda7 60%, #6ec8b4 100%) !important;
  transform: translateY(-1px);
  box-shadow:
    0 10px 24px rgba(82, 183, 161, 0.38),
    inset 0 1px 0 rgba(255, 255, 255, 0.3) !important;
}

.login-primary-btn:active:not(:disabled) {
  transform: translateY(0);
}

.login-primary-btn:disabled {
  opacity: 0.58 !important;
  cursor: not-allowed;
  transform: none !important;
}

/* 淡薄荷绿描边辅助按钮（验证码按钮，呼应礼品卡按钮风格） */
.login-outline-btn {
  height: 44px !important;
  padding: 0 14px !important;
  border-radius: 12px !important;
  font-size: 13px !important;
  font-weight: 500 !important;
  color: #1f8a75 !important;
  background: linear-gradient(
    135deg,
    rgba(102, 201, 179, 0.14) 0%,
    rgba(240, 253, 250, 0.9) 100%
  ) !important;
  border: 1px solid rgba(102, 201, 179, 0.38) !important;
  transition: all 0.2s ease !important;
  cursor: pointer;
}

.login-outline-btn:hover:not(:disabled) {
  background: linear-gradient(
    135deg,
    rgba(102, 201, 179, 0.22) 0%,
    rgba(236, 253, 245, 0.95) 100%
  ) !important;
  border-color: rgba(82, 183, 161, 0.55) !important;
}

.login-secondary-btn {
  height: 44px !important;
  padding: 0 18px !important;
  border-radius: 12px !important;
  border: 1px solid #e2e8f0 !important;
  background: #ffffff !important;
  color: #475569 !important;
  font-weight: 500 !important;
  cursor: pointer;
}

.login-secondary-btn:hover {
  background: #f8fafc !important;
  color: #1e293b !important;
}

/* 模态框统一卡片样式 */
.login-modal-card {
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.98);
  border: 1px solid rgba(226, 232, 240, 0.9);
  box-shadow:
    0 24px 60px rgba(15, 23, 42, 0.16),
    0 8px 20px rgba(102, 201, 179, 0.08);
}

.login-modal-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  border: none;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.2s ease;
}

.login-modal-close:hover {
  background: #f1f5f9;
  color: #334155;
}
</style>

<style scoped>
/* Shimmer 动画效果 */
@keyframes shimmer {
  0% {
    background-position: -200px 0;
  }
  100% {
    background-position: calc(200px + 100%) 0;
  }
}

.animate-shimmer {
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.4),
    transparent
  );
  background-size: 200px 100%;
  animation: shimmer 2s infinite;
  background-clip: text;
  -webkit-background-clip: text;
}

.login-theme {
  min-height: 100vh;
  min-height: 100dvh;
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

/* ==================== 落地页 + 登录页二合一布局 ==================== */
.login-unified-shell {
  max-width: 448px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
  align-items: center;
}

.login-showcase-panel {
  display: none;
}

.login-form-column {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.login-mobile-highlights {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.mobile-highlight-chip {
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 500;
  color: #1f6b5b;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(41, 135, 115, 0.16);
  backdrop-filter: blur(10px);
}

@media (min-width: 960px) {
  .login-unified-shell {
    max-width: 1040px;
    grid-template-columns: minmax(0, 1.08fr) minmax(380px, 432px);
    gap: 52px;
  }

  .login-showcase-panel {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 8px 4px;
    color: #0f172a;
  }

  .login-mobile-highlights {
    display: none;
  }
}

.showcase-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  align-self: flex-start;
  padding: 6px 13px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  color: #1f6b5b;
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(41, 135, 115, 0.2);
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
  backdrop-filter: blur(12px);
}

.showcase-eyebrow-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 8px rgba(16, 185, 129, 0.6);
}

.showcase-eyebrow-code {
  font-weight: 700;
  letter-spacing: 0.04em;
}

.showcase-eyebrow-sep {
  opacity: 0.45;
}

.showcase-title {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.showcase-title-main {
  font-size: clamp(32px, 3.6vw, 44px);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.12;
  background: linear-gradient(135deg, #0f172a 0%, #1f6b5b 62%, #0284c7 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.showcase-title-sub {
  font-size: clamp(18px, 1.8vw, 22px);
  font-weight: 600;
  color: #334155;
  line-height: 1.35;
}

.showcase-desc {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.7;
  color: #475569;
  max-width: 520px;
}

.showcase-features {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.showcase-feature-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 13px 15px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.88);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04);
  backdrop-filter: blur(14px);
}

.showcase-feature-icon {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(41, 135, 115, 0.12);
  color: #1f6b5b;
}

.showcase-feature-copy {
  min-width: 0;
}

.showcase-feature-title {
  font-size: 14px;
  font-weight: 650;
  color: #0f172a;
  line-height: 1.3;
}

.showcase-feature-desc {
  margin-top: 2px;
  font-size: 12.5px;
  color: #64748b;
  line-height: 1.45;
}

.showcase-metrics-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.showcase-metric-pill {
  display: inline-flex;
  align-items: baseline;
  gap: 7px;
  padding: 8px 13px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.65);
  border: 1px solid rgba(15, 23, 42, 0.07);
}

.showcase-metric-val {
  font-size: 14px;
  font-weight: 700;
  color: #1f6b5b;
  font-variant-numeric: tabular-nums;
}

.showcase-metric-label {
  font-size: 12px;
  color: #64748b;
}

.showcase-entry-tip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  align-self: flex-start;
  font-size: 12px;
  color: #475569;
}

.showcase-entry-badge {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(41, 135, 115, 0.12);
  color: #1f6b5b;
  font-weight: 600;
}

.showcase-entry-domain {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-weight: 600;
  color: #0f172a;
}

/* 深色模式与深色特效背景下的高对比适配 */
html.dark .showcase-eyebrow,
.is-dark-backdrop .showcase-eyebrow {
  background: rgba(15, 23, 42, 0.72);
  border-color: rgba(102, 201, 179, 0.3);
  color: #7cd4c0;
}

html.dark .showcase-title-main,
.is-dark-backdrop .showcase-title-main {
  background: linear-gradient(135deg, #f8fafc 0%, #7cd4c0 64%, #38bdf8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

html.dark .showcase-title-sub,
.is-dark-backdrop .showcase-title-sub {
  color: #e2e8f0;
}

html.dark .showcase-desc,
.is-dark-backdrop .showcase-desc,
html.dark .showcase-feature-desc,
.is-dark-backdrop .showcase-feature-desc,
html.dark .showcase-metric-label,
.is-dark-backdrop .showcase-metric-label,
html.dark .showcase-entry-tip,
.is-dark-backdrop .showcase-entry-tip {
  color: #cbd5e1;
}

html.dark .showcase-feature-card,
.is-dark-backdrop .showcase-feature-card,
html.dark .showcase-metric-pill,
.is-dark-backdrop .showcase-metric-pill {
  background: rgba(15, 23, 42, 0.68);
  border-color: rgba(148, 163, 184, 0.2);
}

html.dark .showcase-feature-title,
.is-dark-backdrop .showcase-feature-title,
html.dark .showcase-entry-domain,
.is-dark-backdrop .showcase-entry-domain {
  color: #f8fafc;
}

html.dark .showcase-feature-icon,
.is-dark-backdrop .showcase-feature-icon,
html.dark .showcase-entry-badge,
.is-dark-backdrop .showcase-entry-badge {
  background: rgba(67, 179, 156, 0.22);
  color: #7cd4c0;
}

html.dark .showcase-metric-val,
.is-dark-backdrop .showcase-metric-val {
  color: #7cd4c0;
}

html.dark .mobile-highlight-chip,
.is-dark-backdrop .mobile-highlight-chip {
  background: rgba(15, 23, 42, 0.72);
  border-color: rgba(102, 201, 179, 0.28);
  color: #7cd4c0;
}
</style>


