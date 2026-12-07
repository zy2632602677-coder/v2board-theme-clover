<template>
  <LandingThemeLoader
    v-if="!isStylesReady"
    theme="wukong"
    :site-name="config.appName"
  />
  <div class="wukong-theme" :class="{ 'is-styles-ready': isStylesReady }">
    <!-- {{ AURA-X: Fix - CSS文件在onMounted中动态加载. Confirmed via zhi___(ID:1737102000). }} -->

    <!-- header area start -->
    <header id="header-top" class="wukong-header" :class="{ 'is-scrolled': isHeaderScrolled }">
      <div class="wukong-header-inner">
        <!-- 左侧：品牌标识 -->
        <a class="wukong-brand" href="#slider-area" @click.prevent="scrollToTop">
          <img
            v-if="logoInfo.isImage"
            :src="logoInfo.imageUrl"
            :alt="config.appName"
            :style="{ height: `${logoInfo.size}px`, width: 'auto', maxWidth: '180px' }"
          />
          <template v-else>
            <span class="wukong-brand-mark">{{ brandInitial }}</span>
            <span class="wukong-brand-name">{{ config.appName }}</span>
          </template>
        </a>

        <!-- 中间：桌面端锚点导航胶囊 -->
        <nav class="wukong-nav-pills" aria-label="主导航">
          <a
            href="#slider-area"
            class="wukong-nav-link"
            :class="{ 'is-active': activeNavSection === 'slider-area' }"
            @click.prevent="scrollToSection('slider-area')"
          >{{ wk.nav.home }}</a>
          <a
            href="#about"
            class="wukong-nav-link"
            :class="{ 'is-active': activeNavSection === 'about' }"
            @click.prevent="scrollToSection('about')"
          >{{ wk.nav.about }}</a>
          <a
            href="#features"
            class="wukong-nav-link"
            :class="{ 'is-active': activeNavSection === 'features' }"
            @click.prevent="scrollToSection('features')"
          >{{ wk.nav.features }}</a>
          <a
            href="#pricing"
            class="wukong-nav-link"
            :class="{ 'is-active': activeNavSection === 'pricing' }"
            @click.prevent="scrollToSection('pricing')"
          >{{ wk.nav.pricing }}</a>
          <a
            v-if="downloadPlatforms.length > 0"
            href="#client"
            class="wukong-nav-link"
            :class="{ 'is-active': activeNavSection === 'client' }"
            @click.prevent="scrollToSection('client')"
          >{{ wk.nav.download }}</a>
        </nav>

        <!-- 右侧：语言切换与认证入口 -->
        <div class="wukong-header-actions">
          <LanguageToggle variant="outline" size="icon" type="dropdown" theme="wukong" />
          <span class="wukong-header-divider" aria-hidden="true"></span>
          <template v-if="!authStore.isAuthenticated">
            <router-link to="/login" class="wukong-btn-ghost">{{ wk.nav.login }}</router-link>
            <router-link to="/login?tab=register" class="wukong-btn-primary">{{ wk.nav.register }}</router-link>
          </template>
          <router-link v-else to="/dashboard" class="wukong-btn-primary">{{ wk.nav.dashboard }}</router-link>
        </div>

        <!-- 移动端右侧：语言切换 + 汉堡按钮 -->
        <div class="wukong-mobile-controls">
          <LanguageToggle variant="outline" size="icon" type="dropdown" theme="wukong" />
          <button
            type="button"
            class="wukong-menu-toggle"
            :aria-expanded="mobileMenuOpen"
            aria-label="切换导航菜单"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <span class="wukong-menu-line" :class="{ 'is-open': mobileMenuOpen }"></span>
            <span class="wukong-menu-line" :class="{ 'is-open': mobileMenuOpen }"></span>
            <span class="wukong-menu-line" :class="{ 'is-open': mobileMenuOpen }"></span>
          </button>
        </div>
      </div>

      <!-- 移动端展开菜单 -->
      <div v-if="mobileMenuOpen" class="wukong-mobile-drawer">
        <nav class="wukong-mobile-nav">
          <a
            href="#slider-area"
            class="wukong-mobile-link"
            :class="{ 'is-active': activeNavSection === 'slider-area' }"
            @click.prevent="handleMobileNav('slider-area')"
          >{{ wk.nav.home }}</a>
          <a
            href="#about"
            class="wukong-mobile-link"
            :class="{ 'is-active': activeNavSection === 'about' }"
            @click.prevent="handleMobileNav('about')"
          >{{ wk.nav.about }}</a>
          <a
            href="#features"
            class="wukong-mobile-link"
            :class="{ 'is-active': activeNavSection === 'features' }"
            @click.prevent="handleMobileNav('features')"
          >{{ wk.nav.features }}</a>
          <a
            href="#pricing"
            class="wukong-mobile-link"
            :class="{ 'is-active': activeNavSection === 'pricing' }"
            @click.prevent="handleMobileNav('pricing')"
          >{{ wk.nav.pricing }}</a>
          <a
            v-if="downloadPlatforms.length > 0"
            href="#client"
            class="wukong-mobile-link"
            :class="{ 'is-active': activeNavSection === 'client' }"
            @click.prevent="handleMobileNav('client')"
          >{{ wk.nav.download }}</a>
        </nav>
        <div class="wukong-mobile-actions">
          <template v-if="!authStore.isAuthenticated">
            <router-link to="/login" class="wukong-btn-ghost" @click="mobileMenuOpen = false">{{ wk.nav.login }}</router-link>
            <router-link to="/login?tab=register" class="wukong-btn-primary" @click="mobileMenuOpen = false">{{ wk.nav.register }}</router-link>
          </template>
          <router-link v-else to="/dashboard" class="wukong-btn-primary" @click="mobileMenuOpen = false">{{ wk.nav.dashboard }}</router-link>
        </div>
      </div>
    </header>
    <!-- header area end -->

    <!-- hero area start -->
    <div class="hero-area slider-4" id="slider-area">
      <div class="slider">
        <div class="container">
          <div class="row">
            <div class="col-md-offset-4 col-sm-offset-4 col-md-8">
              <div class="hero-text mr-ri-l">
                <h1>{{ config.appName }}</h1>
                <h1>{{ wk.hero.headline }}</h1>
                <p>{{ wk.hero.subtitle }}</p>
                <template v-if="!authStore.isAuthenticated">
                  <router-link to="/login" class="hero-btn">{{ wk.nav.login }}</router-link>
                  <!-- {{ AURA-X: Modify - Hero CTA 指向登录页注册Tab。Confirmed via zhi___(ID:方案B)。 }} -->
                  <router-link to="/login?tab=register" class="hero-btn">{{ wk.hero.register }}</router-link>
                </template>
                <router-link v-else to="/dashboard" class="hero-btn">{{ wk.nav.dashboard }}</router-link>
              </div>
            </div>
          </div>
        </div>
        <div class="slide-animation" :class="{ 'is-animated': isStylesReady }">
          <img src="/theme/wukong/png/10.png" alt="">
        </div>
      </div>
    </div>
    <!-- hero area end -->

    <!-- service area start -->
    <section class="service-area gray-bg">
      <div class="container">
        <div class="row">
          <div class="col-md-4 col-sm-6">
            <div class="single-service">
              <div class="service-content">
                <h2>各大平台全通用</h2>
                <p>一个账号各大平台全通用（MacOS、Windows、IOS、Android、Linux和路由器等）</p>
              </div>
            </div>
          </div>
          <div class="col-md-4 col-sm-6">
            <div class="single-service">
              <div class="service-content">
                <h2>高速流畅</h2>
                <p>油管4K视频、网络直播如滑水般流畅，谷歌Google、推特、脸谱毫无压力，支持免费体验</p>
              </div>
            </div>
          </div>
          <div class="col-md-4 hidden-sm">
            <div class="single-service">
              <div class="service-content">
                <h2>长期运营</h2>
                <p>信誉可靠，实力雄厚，提供长期运营的VPN服务</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <!-- service area start -->

    <!-- About area start -->
    <section id="about" class="about-area pt-125">
      <div class="container">
        <div class="row">
          <div class="col-md-6">
            <div class="about-content">
              <h2>在你心爱的电子设备中使用，无论是移动的手机还是固定的电脑，随时随处可用</h2>
              <p>{{ config.appName }}的服务适用于 macOS、iOS、Android、Windows 和 Linux，借助第三方客户端，可在手机、电脑、路由器、游戏机、电视盒子中使用。</p>
              <p>通过 {{ config.appName }} 的服务，可以观看包括 Netflix、Hulu、HBO、TVB、Happyon、AbemaTV 等在内的多种流媒体视频，聆听包括 Spotify、Pandora 等在内的流媒体音乐。</p>
            </div>
          </div>
          <div class="col-md-6">
            <div class="about-img">
              <img src="/theme/wukong/png/about.png" alt="">
            </div>
          </div>
        </div>
      </div>
    </section>
    <!-- About area end -->

    <!-- Feature area start -->
    <section id="features" class="feature-area gray-bg pt-128 pb-70">
      <div class="container">
        <div class="row">
          <div class="col-md-12 col-sm-12">
            <div class="section-heading pb-55 text-center">
              <h2>产品优势</h2>
              <p>产品创新，采用分布式高可用集群与 BGP 全中转隧道加速技术，全面支持 VLESS、Trojan、Hysteria2 等新一代高速加密协议</p>
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col-md-4 col-sm-6">
            <div class="awesome-feature text-center">
              <div class="awesome-feature-icon">
                <span><i class="icofont icofont-alarm"></i></span>
              </div>
              <div class="awesome-feature-details">
                <h5>全球网络覆盖</h5>
                <p>覆盖亚太、北美、西欧等全球网络区域，具备香港、东京等数据交换中心</p>
              </div>
            </div>
          </div>
          <div class="col-md-4 col-sm-6">
            <div class="awesome-feature text-center">
              <div class="awesome-feature-icon">
                <span><i class="icofont icofont-light-bulb"></i></span>
              </div>
              <div class="awesome-feature-details">
                <h5>智能极速带宽</h5>
                <p>智能带宽动态管理技术，带来极畅快的网络体验</p>
              </div>
            </div>
          </div>
          <div class="col-md-4 hidden-sm">
            <div class="awesome-feature text-center">
              <div class="awesome-feature-icon">
                <span><i class="icofont icofont-code"></i></span>
              </div>
              <div class="awesome-feature-details">
                <h5>智能安全防护</h5>
                <p>智能加密技术确保用户会话不被非法窃听，保障个人隐私安全</p>
              </div>
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col-md-4 col-sm-6">
            <div class="awesome-feature text-center">
              <div class="awesome-feature-icon">
                <span><i class="icofont icofont-ui-video-chat"></i></span>
              </div>
              <div class="awesome-feature-details">
                <h5>教育科研</h5>
                <p>{{ config.appName }}帮助科研人员科学上网，随时随地查阅科研文献</p>
              </div>
            </div>
          </div>
          <div class="col-md-4 col-sm-6">
            <div class="awesome-feature text-center">
              <div class="awesome-feature-icon">
                <span><i class="icofont icofont-ui-head-phone"></i></span>
              </div>
              <div class="awesome-feature-details">
                <h5>视听娱乐</h5>
                <p>{{ config.appName }}实现颠覆性的4K高清视频超畅快体验</p>
              </div>
            </div>
          </div>
          <div class="col-md-4 hidden-sm">
            <div class="awesome-feature text-center">
              <div class="awesome-feature-icon">
                <span><i class="icofont icofont-heart"></i></span>
              </div>
              <div class="awesome-feature-details">
                <h5>跨境外贸</h5>
                <p>{{ config.appName }}帮助外贸人员使用外贸应用连接全球客户</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <!-- Feature feature area end -->

    <!-- How it work start -->
    <section class="how-work-area pt-130 pb-125 bg-1">
      <div class="container">
        <div class="row">
          <div class="col-md-6">
            <div class="how-work-right text-center">
              <img src="/theme/wukong/png/work.png" alt="">
            </div>
          </div>
          <div class="col-md-6">
            <div class="how-work-left mt-90">
              <h2>产品使用</h2>
              <div class="how-work-tab mt-55">
                <ul>
                  <li :class="{ active: activeTab === 0 }"><a @click="setActiveTab(0)">1. 注册</a></li>
                  <li :class="{ active: activeTab === 1 }"><a @click="setActiveTab(1)">2. 下载</a></li>
                  <li :class="{ active: activeTab === 2 }"><a @click="setActiveTab(2)">3. 运行</a></li>
                </ul>
                <div class="tab-content">
                  <div v-if="activeTab === 0" class="mt-45 tab-pane fade in active">
                    <p>1.免费注册并登录，进入用户中心</p>
                  </div>
                  <div v-if="activeTab === 1" class="mt-45 tab-pane fade in active">
                    <p>2.并安装对应平台的客户端软件</p>
                  </div>
                  <div v-if="activeTab === 2" class="mt-45 tab-pane fade in active">
                    <p>3.观看本站提供的原创视频教程，运行和配置客户端软件，畅游云端世界</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <!-- How it work End -->
    <!-- fun fact area start -->
    <section class="funfact-area bg-2 pt-125 pb-130">
      <div class="container">
        <div class="row">
          <div class="col-sm-3">
            <div class="single-fact text-center">
              <h2 class="counter">28000</h2>
              <h5>教育科研工作者</h5>
            </div>
          </div>
          <div class="col-sm-3">
            <div class="single-fact text-center">
              <h2 class="counter">39000</h2>
              <h5>视听娱乐用户</h5>
            </div>
          </div>
          <div class="col-sm-3">
            <div class="single-fact text-center">
              <h2 class="counter">23000</h2>
              <h5>币圈炒股用户</h5>
            </div>
          </div>
          <div class="col-sm-3">
            <div class="single-fact text-center">
              <h2 class="counter">11000</h2>
              <h5>跨境外贸工作者</h5>
            </div>
          </div>
        </div>
      </div>
    </section>
    <!-- fun fact area end -->

    <!-- Pricing Plan Area Start -->
    <section id="pricing" class="pricing-area pt-130 pb-100">
      <div class="container">
        <div class="row">
          <div class="col-sm-12">
            <div class="section-heading pb-55 text-center">
              <h2>出色的体验，意想不到的价格</h2>
              <p>不要把宝贵的时间，浪费在等待上。即刻开启全球网络中继服务，在任何时间任何地点访问全球互联网。</p>
            </div>
          </div>
        </div>
        <!-- {{ AURA-X: Modify - 添加滑动指示器的Tab切换. Confirmed via zhi___(ID:1737102900). }} -->
        <!-- 套餐类型切换 -->
        <div v-if="apiPlans.length > 0 && !isLoadingPlans" class="row">
          <div class="col-md-12">
            <div class="plan-type-tabs-wrapper text-center mb-50">
              <div ref="tabGroupRef" class="plan-type-tabs">
                <!-- 滑动背景指示器 -->
                <div class="tab-indicator" :style="indicatorStyle"></div>

                <button
                  v-for="(tab, index) in planTypeTabs"
                  :key="tab.value"
                  :ref="el => { if (el) tabRefs[index] = el as HTMLElement }"
                  :class="['plan-type-tab', { 'active': planType === tab.value }]"
                  @click="setPlanType(tab.value)"
                >
                  {{ tab.label }}
                  <span v-if="tab.count > 0" class="tab-count">{{ tab.count }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 加载状态 -->
        <div v-if="isLoadingPlans" class="loading-plans">
          <div class="row">
            <div class="col-md-12 text-center">
              <p style="color: #666; font-size: 16px; padding: 40px 20px;">正在加载套餐信息...</p>
            </div>
          </div>
        </div>

        <!-- 错误状态 -->
        <div v-else-if="plansError" class="error-plans">
          <div class="row">
            <div class="col-md-12 text-center">
              <div style="color: #ff6b6b; background: rgba(255, 107, 107, 0.1); border-radius: 8px; margin: 20px auto; max-width: 500px; padding: 20px;">
                <p>⚠️ {{ plansError }}</p>
                <p><small style="color: #999; font-size: 12px;">显示默认套餐信息</small></p>
              </div>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else-if="displayPlans.length === 0 && !isLoadingPlans" class="row">
          <div class="col-md-12 text-center">
            <div style="color: #999; padding: 60px 20px;">
              <p style="font-size: 18px; margin-bottom: 10px;">暂无可用套餐</p>
              <p style="font-size: 14px;">请切换到其他套餐类型查看</p>
            </div>
          </div>
        </div>

        <!-- {{ AURA-X: Modify - 使用displayPlans和Shadow DOM渲染. Confirmed via zhi___(ID:1737102700). }} -->
        <!-- 套餐列表 -->
        <div v-if="!isLoadingPlans && displayPlans.length > 0" class="row pricing-cards-row">
          <div v-for="(plan, idx) in displayPlans" :key="plan.id || plan.name" class="col-md-4 col-sm-6 pricing-card-col">
            <div class="pricing-single white-bg text-center mb-30" :class="{ 'is-mobile-expanded': isWkPlanExpanded(plan.id ?? idx) }">
              <div class="wk-mobile-summary" @click="toggleWkPlanExpand(plan.id ?? idx)">
                <div class="price-titel wk-title-row">
                  <h4>{{ plan.name }}</h4>
                  <button
                    type="button"
                    class="wk-mobile-expand"
                    @click.stop="toggleWkPlanExpand(plan.id ?? idx)"
                  >
                    <span>{{ isWkPlanExpanded(plan.id ?? idx) ? '收起' : '详情' }}</span>
                    <span class="wk-chevron" :class="{ 'is-rotated': isWkPlanExpanded(plan.id ?? idx) }">▾</span>
                  </button>
                </div>
                <div class="pricing-price">
                  <span class="price-currency">{{ plan.currency }}</span>
                  <span class="price-amount">{{ plan.price }}</span>
                  <span class="price-billing">/ {{ plan.billing }}</span>
                </div>
              </div>
              <div class="wk-collapsible-detail">
                <div class="price-decs">
                  <!-- Shadow DOM渲染 -->
                  <div v-if="hasApiPlanContent(plan)" class="plan-rich-content">
                    <div
                      :data-plan-id="plan.id"
                      class="shadow-html-container"
                    ></div>
                  </div>
                  <!-- 后备：使用特性列表 -->
                  <ul v-else>
                    <li v-for="(feature, fIndex) in plan.features" :key="fIndex" class="plan-feature-item">
                      <span v-if="feature.support !== null" class="feature-icon">{{ feature.support ? '✓' : '✗' }}</span>
                      <span class="feature-text" v-html="formatFeatureText(feature.name)"></span>
                    </li>
                  </ul>
                </div>
                <div class="ordr-btn">
                  <router-link to="/login?tab=register">{{ wk.pricing.orderNow }}</router-link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <!-- Pricing Plan Area End -->

    <!-- Team Area Start -->
    <section id="team" class="team-area ptb-130">
      <div class="container">
        <div class="row">
          <div class="col-sm-12">
            <div class="section-heading pb-55 text-center">
              <h2>客户群体</h2>
              <p>聚集教育、科研、币圈、跨境外贸、娱乐资讯等各行各业的精英人士</p>
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col-md-3 col-sm-6">
            <div class="team-single">
              <img src="/theme/wukong/png/1.png" alt="">
              <div class="team-overlay text-center">
                <h5>Sathi</h5>
                <h6>科研人员</h6>
              </div>
            </div>
          </div>
          <div class="col-md-3 col-sm-6">
            <div class="team-single">
              <img src="/theme/wukong/png/2.png" alt="">
              <div class="team-overlay text-center">
                <h5>Kausar</h5>
                <h6>娱乐爱好者</h6>
              </div>
            </div>
          </div>
          <div class="col-md-3 col-sm-6">
            <div class="team-single">
              <img src="/theme/wukong/png/3.png" alt="">
              <div class="team-overlay text-center">
                <h5>Nirob</h5>
                <h6>币圈投资者</h6>
              </div>
            </div>
          </div>
          <div class="col-md-3 col-sm-6">
            <div class="team-single">
              <img src="/theme/wukong/png/4.png" alt="">
              <div class="team-overlay text-center">
                <h5>Rana</h5>
                <h6>外贸工作者</h6>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonial Area Start -->
    <section class="testimonial-area bg-4 ptb-130">
      <div class="container">
        <div class="row">
          <div class="col-sm-12">
            <div class="section-heading pb-55 text-center">
              <h2>用户评价</h2>
              <p>来自全球用户的真实反馈</p>
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col-md-12">
            <div class="testimonial-active">
              <div class="col-md-12">
                <div class="testimonial-desc text-center">
                  <p>服务很棒，速度很快，客服态度也很好，推荐大家使用。</p>
                  <h4>张先生</h4>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <!-- Testimonial Area End -->

    <!-- Download Area Start -->
    <section v-if="downloadPlatforms.length > 0" id="client" class="download-area bg-3 ptb-130">
      <div class="container">
        <div class="row">
          <div class="col-sm-12">
            <div class="section-heading text-center pb-45">
              <h2>{{ wk.download.title }}</h2>
              <p>{{ wk.download.subtitle }}</p>
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col-md-12">
            <div class="download-option-btn text-center">
              <ul>
                <li>
                  <template v-for="platform in downloadPlatforms" :key="platform.key">
                    <a
                      v-if="platform.downloadUrl"
                      :class="{ active: platform.active }"
                      :href="platform.downloadUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <i :class="platform.icon"></i> {{ platform.label }}
                    </a>
                    <router-link
                      v-else
                      :class="{ active: platform.active }"
                      to="/login"
                    >
                      <i :class="platform.icon"></i> {{ platform.label }}
                    </router-link>
                  </template>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
    <!-- Download Area End -->

    <!-- Copyright Area Start -->
    <div class="copyright-area">
      <div class="container">
        <div class="row">
          <div class="col-md-12">
            <div class="copyright-area text-center">
              <div v-if="contactInfo.support_email || telegramUrl !== '#'" class="contact-social text-center pt-70 pb-35">
                <div class="wukong-contact-links">
                  <a
                    v-if="contactInfo.support_email"
                    :href="`mailto:${contactInfo.support_email}`"
                    class="wukong-contact-pill"
                  >
                    <i class="fa fa-envelope"></i>
                    <span>{{ contactInfo.support_email }}</span>
                  </a>
                  <a
                    v-if="telegramUrl !== '#'"
                    :href="telegramUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="wukong-contact-pill"
                  >
                    <i class="fa fa-paper-plane"></i>
                    <span>{{ telegramDisplay }}</span>
                  </a>
                </div>
              </div>
              <div class="copyright-text">
                <p>Copyright © <a href="#slider-area" @click.prevent="scrollToTop">{{ config.appName }}.</a> All Rights Reserved.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- Copyright Area End -->
  </div>
</template>

<script setup lang="ts">
// {{ AURA-X: Modify - 添加marked库和computed支持. Confirmed via zhi___(ID:1737102700). }}
import { ref, onMounted, onUnmounted, computed, nextTick, watch } from 'vue'
import { useGlobalI18n } from '@/i18n'
import { normalizeTelegramLink, formatTelegramDisplay } from '@/utils/telegram'
import { getContactConfig, getLogoConfig, type AppConfig } from '@/utils/configLoader'
import { useAuthStore } from '@/stores/auth'
import LanguageToggle from '@/components/ui/LanguageToggle.vue'
import LandingThemeLoader from '@/components/landing/LandingThemeLoader.vue'
import { sortPlansRegularFirst } from '@/utils/planFilterLabel'
import { marked } from '@/utils/markdown'

interface Props {
  config?: AppConfig | null
}

const props = defineProps<Props>()

// TypeScript接口定义
interface PlanFeature {
  support: boolean | null
  name: string
}

// {{ AURA-X: Fix - 修改id和period为可选字段. Confirmed via zhi___(). }}
interface Plan {
  id?: number
  name: string
  price: string
  currency: string
  billing: string
  features: PlanFeature[]
  period?: string
  popular?: boolean
}

// V2Board套餐数据类型
interface V2BoardPlan {
  id: number
  name: string
  content: string
  month_price: number | null
  quarter_price: number | null
  half_year_price: number | null
  year_price: number | null
  two_year_price: number | null
  three_year_price: number | null
  onetime_price: number | null
  reset_price: number | null
  capacity_limit: number | null
  speed_limit: number | null
  show: number
  sell: number
  renew: number
  created_at: number
  updated_at: number
}

// 全站统一 Logo 解析（优先响应父组件传入的站点配置，回退全局配置）
const logoInfo = computed(() => {
  const globalConfig = (window as any).V2BOARD_CONFIG
  return getLogoConfig(props.config || globalConfig)
})

const expandedWkPlans = ref<Record<string | number, boolean>>({})
const isWkPlanExpanded = (key: string | number) => Boolean(expandedWkPlans.value[key])
const toggleWkPlanExpand = (key: string | number) => {
  if (typeof window !== 'undefined' && window.innerWidth > 767) return
  expandedWkPlans.value = { ...expandedWkPlans.value, [key]: !expandedWkPlans.value[key] }
}

// 配置数据
const config = computed(() => ({
  appName: logoInfo.value.text
}))

// 仅允许 http/https 或站内相对路径，防止非法协议注入
const normalizeDownloadUrl = (value: unknown): string => {
  if (typeof value !== 'string') return ''
  const url = value.trim()
  if (!url) return ''
  return /^(https?:\/\/|\/)/i.test(url) ? url : ''
}

// 悟空主题软件下载平台列表（支持后台配置显示开关与下载地址）
const baseDownloadPlatforms = [
  { key: 'macos', label: 'MacOS', icon: 'icofont icofont-brand-apple', active: false },
  { key: 'windows', label: 'Windows', icon: 'icofont icofont-brand-windows', active: true },
  { key: 'ios', label: 'App Store', icon: 'icofont icofont-brand-apple', active: false },
  { key: 'android', label: 'Android', icon: 'icofont icofont-brand-android-robot', active: false }
] as const

const downloadPlatforms = computed(() => {
  const themeConfig =
    (props.config as any)?.LANDING_PAGE?.THEMES?.wukong ||
    (window as any).V2BOARD_CONFIG?.LANDING_PAGE?.THEMES?.wukong
  const configPlatforms = themeConfig?.CLIENT_DOWNLOAD?.PLATFORMS || {}

  return baseDownloadPlatforms
    .filter((item) => configPlatforms[item.key]?.ENABLED !== false)
    .map((item) => ({
      ...item,
      downloadUrl: normalizeDownloadUrl(configPlatforms[item.key]?.DOWNLOAD_URL)
    }))
})

// 联系信息（优先复用 config.json -> CONTACT，并兼容 /api/contact-info）
const initialContact = getContactConfig(props.config)
const contactInfo = ref({
  support_email: initialContact.email,
  telegram_username: initialContact.telegramRaw
})

// 获取联系信息
const fetchContactInfo = async () => {
  const fromConfig = getContactConfig(props.config)
  if (fromConfig.email || fromConfig.telegramRaw) {
    contactInfo.value = {
      support_email: fromConfig.email,
      telegram_username: fromConfig.telegramRaw
    }
    return
  }
  try {
    const response = await fetch('/api/contact-info')
    const result = await response.json()
    if (result.success && result.data) {
      contactInfo.value = {
        support_email: result.data.support_email || '',
        telegram_username: result.data.telegram_username || ''
      }
    }
  } catch (_error) {
    // 使用默认值
  }
}

// Telegram链接与展示文本
const telegramUrl = computed(() => {
  if (contactInfo.value.telegram_username) {
    return normalizeTelegramLink(contactInfo.value.telegram_username)
  }
  return '#'
})

const telegramDisplay = computed(() => {
  return formatTelegramDisplay(contactInfo.value.telegram_username)
})

// 顶栏导航页内平滑滚动（兼容 Hash 路由，避免修改 location.hash 导致跳转到空白路由）
const authStore = useAuthStore()
const activeNavSection = ref('slider-area')
const mobileMenuOpen = ref(false)
const isHeaderScrolled = ref(false)

const brandInitial = computed(() => {
  const name = config.value.appName?.trim() || 'V'
  return name.charAt(0).toUpperCase()
})

const scrollToTop = () => {
  activeNavSection.value = 'slider-area'
  mobileMenuOpen.value = false
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const scrollToSection = (sectionId: string) => {
  activeNavSection.value = sectionId
  if (sectionId === 'slider-area') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }

  const target = document.getElementById(sectionId)
  if (target) {
    const headerHeight = document.getElementById('header-top')?.offsetHeight || 68
    const targetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight
    window.scrollTo({ top: Math.max(targetTop, 0), behavior: 'smooth' })
  }
}

const handleMobileNav = (sectionId: string) => {
  mobileMenuOpen.value = false
  scrollToSection(sectionId)
}

const handleWindowScroll = () => {
  const scrollY = window.scrollY
  isHeaderScrolled.value = scrollY > 24

  const headerOffset = (document.getElementById('header-top')?.offsetHeight || 68) + 80
  const sectionIds = downloadPlatforms.value.length > 0
    ? ['slider-area', 'about', 'features', 'pricing', 'client']
    : ['slider-area', 'about', 'features', 'pricing']

  let current = 'slider-area'
  for (const id of sectionIds) {
    const el = document.getElementById(id)
    if (el && el.getBoundingClientRect().top <= headerOffset) {
      current = id
    }
  }
  activeNavSection.value = current
}

// Tab切换功能
const activeTab = ref(0)

const setActiveTab = (index: number) => {
  // console.log('切换到Tab:', index)
  activeTab.value = index
  // console.log('当前activeTab:', activeTab.value)
}

// {{ AURA-X: Add - 多语言支持. Confirmed via zhi___(ID:1737033200). }}
// 多语言支持
const { tString, currentLocale } = useGlobalI18n()

// 悟空落地页核心区域多语言词库（响应顶栏语言切换）
const WUKONG_I18N: Record<string, {
  nav: { home: string; about: string; features: string; pricing: string; download: string; login: string; register: string; dashboard: string }
  hero: { headline: string; subtitle: string; register: string }
  pricing: { all: string; regular: string; onetime: string; orderNow: string }
  download: { title: string; subtitle: string }
}> = {
  'zh-CN': {
    nav: { home: '首页', about: '产品', features: '优势', pricing: '价格', download: '下载', login: '登录', register: '免费注册', dashboard: '用户中心' },
    hero: { headline: '全球网络中继服务，随时随处尽情使用', subtitle: '通过我们的网络访问内容提供商、公司网络和公共云服务', register: '立即注册' },
    pricing: { all: '全部套餐', regular: '周期性套餐', onetime: '一次性套餐', orderNow: '立即订购' },
    download: { title: '软件下载', subtitle: '请下载客户端软件，免费注册并登录，进入用户中心观看视频教程' }
  },
  'zh-TW': {
    nav: { home: '首頁', about: '產品', features: '優勢', pricing: '價格', download: '下載', login: '登入', register: '免費註冊', dashboard: '用戶中心' },
    hero: { headline: '全球網路中繼服務，隨時隨處盡情使用', subtitle: '透過我們的網路存取內容提供商、企業網路與公共雲服務', register: '立即註冊' },
    pricing: { all: '全部方案', regular: '週期性方案', onetime: '一次性方案', orderNow: '立即訂購' },
    download: { title: '軟體下載', subtitle: '請下載用戶端軟體，免費註冊並登入，進入用戶中心觀看教學' }
  },
  'en-US': {
    nav: { home: 'Home', about: 'Product', features: 'Features', pricing: 'Pricing', download: 'Download', login: 'Sign In', register: 'Get Started', dashboard: 'Dashboard' },
    hero: { headline: 'Global Network Relay, Anytime Anywhere', subtitle: 'Access content providers, corporate networks, and public clouds at high speed', register: 'Get Started' },
    pricing: { all: 'All Plans', regular: 'Subscription', onetime: 'One-Time', orderNow: 'Subscribe Now' },
    download: { title: 'Downloads', subtitle: 'Download the client app for your device and sign in to get started' }
  },
  'ja-JP': {
    nav: { home: 'ホーム', about: '製品', features: '特長', pricing: '料金', download: 'ダウンロード', login: 'ログイン', register: '無料で始める', dashboard: 'ダッシュボード' },
    hero: { headline: 'グローバル中継ネットワーク、いつでも快適に', subtitle: 'コンテンツ配信、企業ネットワーク、クラウドへ高速・安全に接続', register: '今すぐ登録' },
    pricing: { all: 'すべて', regular: '定期プラン', onetime: '買い切り', orderNow: '今すぐ購入' },
    download: { title: 'アプリダウンロード', subtitle: '対応クライアントをダウンロードし、ログインしてご利用を開始してください' }
  },
  'ko-KR': {
    nav: { home: '홈', about: '제품', features: '특징', pricing: '요금제', download: '다운로드', login: '로그인', register: '무료 시작', dashboard: '대시보드' },
    hero: { headline: '글로벌 네트워크 중계 서비스, 언제 어디서나', subtitle: '콘텐츠 제공업체, 기업 네트워크 및 퍼블릭 클라우드에 고속 연결', register: '지금 가입' },
    pricing: { all: '전체 요금제', regular: '정기 구독', onetime: '일회성', orderNow: '지금 구독' },
    download: { title: '앱 다운로드', subtitle: '클라이언트 앱을 다운로드하고 로그인하여 바로 시작하세요' }
  }
}

const wk = computed(() => WUKONG_I18N[currentLocale.value] || WUKONG_I18N['zh-CN'])

watch(currentLocale, () => {
  updateIndicatorPosition()
})

// {{ AURA-X: Add - 套餐类型切换支持和滑动指示器. Confirmed via zhi___(ID:1737102900). }}
// 套餐相关响应式数据
type PlanFilterType = 'all' | 'regular' | 'onetime'
const isLoadingPlans = ref(false)
const plansError = ref<string | null>(null)
const planType = ref<PlanFilterType>('all')
const apiPlans = ref<V2BoardPlan[]>([])

// Tab引用
const tabGroupRef = ref<HTMLElement>()
const tabRefs = ref<HTMLElement[]>([])

// 指示器样式
const indicatorStyle = ref({
  left: '0px',
  width: '0px'
})

// {{ AURA-X: Modify - 使用多语言翻译替换硬编码文本. Confirmed via zhi___(ID:1737033200). }}
// 默认套餐数据（作为后备）
const plans = ref<Plan[]>([
  {
    name: tString('plans.themes.planNames.standard'),
    price: '9.9',
    currency: '¥',
    billing: tString('plans.themes.billing.monthly'),
    features: [
      { support: null, name: `50GB ${tString('plans.themes.features.traffic')}` },
      { support: null, name: `2个 ${tString('plans.themes.features.clients')}` },
      { support: null, name: tString('plans.themes.features.workOrderSupport') },
      { support: null, name: tString('plans.themes.features.internationalNodes') }
    ]
  },
  {
    name: tString('plans.themes.planNames.premium'),
    price: '19.9',
    currency: '¥',
    billing: tString('plans.themes.billing.monthly'),
    features: [
      { support: null, name: `100GB ${tString('plans.themes.features.traffic')}` },
      { support: null, name: `4个 ${tString('plans.themes.features.clients')}` },
      { support: null, name: tString('plans.themes.features.onlineSupport') },
      { support: null, name: tString('plans.themes.features.internationalNodes') },
      { support: null, name: tString('plans.themes.features.domesticNodes') }
    ]
  },
  {
    name: tString('plans.themes.planNames.enhanced'),
    price: '29.9',
    currency: '¥',
    billing: tString('plans.themes.billing.monthly'),
    features: [
      { support: null, name: `300GB ${tString('plans.themes.features.traffic')}` },
      { support: null, name: `8个 ${tString('plans.themes.features.clients')}` },
      { support: null, name: tString('plans.themes.features.onlineSupport') },
      { support: null, name: tString('plans.themes.features.internationalNodes') },
      { support: null, name: tString('plans.themes.features.domesticNodes') },
      { support: null, name: tString('plans.themes.features.iplcNodes') }
    ]
  }
])

// API调用函数
const fetchGuestPlans = async () => {
  isLoadingPlans.value = true
  plansError.value = null

  try {
    // console.log('[WukongTheme] 开始获取游客套餐信息...')

    const response = await fetch('/api/guest/plans')
    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || `HTTP ${response.status}`)
    }

    if (result.success && Array.isArray(result.data)) {
      apiPlans.value = result.data

      // 初始化所有套餐的Shadow DOM
      nextTick(() => {
        displayPlans.value.forEach(plan => {
          if (hasApiPlanContent(plan)) {
            initShadowDOM(plan)
          }
        })
      })
    } else {
      apiPlans.value = []
    }

  } catch (_error) {
    // 静默降级为默认套餐展示，不向访客暴露后台内部错误提示
    apiPlans.value = []
    plansError.value = null
  } finally {
    isLoadingPlans.value = false
  }
}

// 解析V2Board套餐内容为特性列表
const parseV2BoardPlanContent = (content: string): PlanFeature[] => {
  if (!content) {
    return [] // 没有内容就返回空数组
  }

  // 如果内容包含HTML标签，直接返回原始HTML内容
  if (content.includes('<') && content.includes('>')) {
    return [{
      support: null,
      name: content // 保持原始HTML内容，在模板中使用v-html渲染
    }]
  }

  // 尝试解析多行内容，每行作为一个特性
  const lines = content.split('\n').filter(line => line.trim())

  if (lines.length > 1) {
    // 多行内容，每行作为一个特性
    return lines.map(line => ({
      support: null,
      name: line.trim()
    }))
  } else {
    // 单行内容，直接返回
    return [{
      support: null,
      name: content.trim()
    }]
  }
}

// 格式化特性文本显示
const formatFeatureText = (text: string): string => {
  if (!text) return ''

  // 处理常见的特性格式
  return text
    .replace(/(\d+)(GB|MB|TB)/gi, '<strong>$1$2</strong>') // 突出显示流量数字
    .replace(/(\d+)个/g, '<strong>$1</strong>个') // 突出显示设备数量
    .replace(/(24\/7|7x24)/gi, '<strong>$1</strong>') // 突出显示24/7支持
    .replace(/(IPLC|专线|中转|国际|标准)/gi, '<strong>$1</strong>') // 突出显示关键词
}

// {{ AURA-X: Add - 套餐类型切换和Shadow DOM支持. Confirmed via zhi___(ID:1737102700). }}
// 套餐类型Tab配置
const planTypeTabs = computed((): Array<{ value: PlanFilterType; label: string; count: number }> => [
  {
    value: 'all',
    label: wk.value.pricing.all,
    count: apiPlans.value.length
  },
  {
    value: 'regular',
    label: wk.value.pricing.regular,
    count: apiPlans.value.filter(p =>
      p.month_price || p.quarter_price || p.half_year_price || p.year_price || p.two_year_price || p.three_year_price
    ).length
  },
  {
    value: 'onetime',
    label: wk.value.pricing.onetime,
    count: apiPlans.value.filter(p => p.onetime_price && p.onetime_price > 0).length
  }
])

// {{ AURA-X: Add - 更新滑动指示器位置. Confirmed via zhi___(ID:1737102900). }}
// 更新指示器位置
const updateIndicatorPosition = () => {
  nextTick(() => {
    const currentIndex = planTypeTabs.value.findIndex(tab => tab.value === planType.value)
    const activeTab = tabRefs.value[currentIndex]

    if (activeTab && tabGroupRef.value) {
      const tabRect = activeTab.getBoundingClientRect()
      const containerRect = tabGroupRef.value.getBoundingClientRect()

      const left = tabRect.left - containerRect.left
      const width = tabRect.width

      indicatorStyle.value = {
        left: `${left}px`,
        width: `${width}px`
      }
    }
  })
}

// {{ AURA-X: Modify - 切换套餐类型时更新指示器和Shadow DOM. Confirmed via zhi___(ID:1737102900). }}
// 切换套餐类型
const setPlanType = (type: PlanFilterType) => {
  planType.value = type

  // 更新指示器位置
  updateIndicatorPosition()

  // 重新初始化Shadow DOM
  nextTick(() => {
    displayPlans.value.forEach(plan => {
      if (hasApiPlanContent(plan)) {
        initShadowDOM(plan)
      }
    })
  })
}

// 显示的套餐列表（根据类型过滤）
const displayPlans = computed(() => {
  if (apiPlans.value.length === 0) {
    return plans.value // 使用默认套餐
  }

  const filtered = planType.value === 'all'
    ? sortPlansRegularFirst(apiPlans.value, { treatZeroAsUnset: true })
    : apiPlans.value.filter(plan => {
        if (planType.value === 'regular') {
          return plan.month_price || plan.quarter_price || plan.half_year_price ||
                 plan.year_price || plan.two_year_price || plan.three_year_price
        } else {
          return plan.onetime_price && plan.onetime_price > 0
        }
      })

  return filtered.map(v2plan => convertV2PlanToDisplay(v2plan))
})

// 转换V2Board套餐为显示格式
const convertV2PlanToDisplay = (v2plan: V2BoardPlan): Plan => {
  const price = v2plan.month_price
    ? { amount: v2plan.month_price / 100, period: '月' }
    : v2plan.quarter_price
    ? { amount: v2plan.quarter_price / 100, period: '季' }
    : v2plan.half_year_price
    ? { amount: v2plan.half_year_price / 100, period: '半年' }
    : v2plan.year_price
    ? { amount: v2plan.year_price / 100, period: '年' }
    : v2plan.two_year_price
    ? { amount: v2plan.two_year_price / 100, period: '两年' }
    : v2plan.three_year_price
    ? { amount: v2plan.three_year_price / 100, period: '三年' }
    : v2plan.onetime_price
    ? { amount: v2plan.onetime_price / 100, period: '一次性' }
    : { amount: 0, period: '月' }

  return {
    id: v2plan.id,
    name: v2plan.name,
    price: price.amount.toFixed(2),
    currency: '¥',
    billing: price.period,
    period: price.period,
    features: parseV2BoardPlanContent(v2plan.content)
  }
}

// 检查套餐是否有API内容
const hasApiPlanContent = (plan: Plan) => {
  const apiPlan = apiPlans.value.find(p => p.id === plan.id)
  return apiPlan && apiPlan.content && apiPlan.content.trim().length > 0
}

// 获取API套餐内容
const getApiPlanContent = (plan: Plan) => {
  const apiPlan = apiPlans.value.find(p => p.id === plan.id)
  let content = apiPlan?.content || ''

  if (!content) return ''

  // Emoji标准化
  content = content.replace(/🖥/g, '💻')

  // 检测Markdown语法
  const hasMarkdown = content.includes('##') ||
                      content.includes('- ') ||
                      content.includes('**') ||
                      content.includes('* ')

  if (hasMarkdown) {
    const htmlContent = marked.parse(content, {
      breaks: true,
      gfm: true
    }) as string

    // console.log(`[Wukong] 套餐 ${plan.name} Markdown已转换为HTML`)
    return htmlContent
  }

  return content
}

// 初始化Shadow DOM
const initShadowDOM = (plan: Plan) => {
  nextTick(() => {
    const container = document.querySelector(`[data-plan-id="${plan.id}"]`)
    if (!container) return

    if (container.shadowRoot) {
      container.shadowRoot.innerHTML = ''
    } else {
      container.attachShadow({ mode: 'open' })
    }

    const content = getApiPlanContent(plan)
    if (content && container.shadowRoot) {
      // {{ AURA-X: Fix - 优化列表样式. Confirmed via zhi___(ID:1737103300). }}
      const baseStyles = `
        <style>
          *, *::before, *::after {
            box-sizing: border-box;
          }
          :host {
            display: block;
            width: 100%;
            font-size: 14px;
            line-height: 1.6;
            color: #4a5568;
            text-align: left;
          }
          :host > * {
            max-width: 100%;
          }
          ul, ol {
            margin: 0.5em 0;
            padding-left: 1.2em;
            list-style-position: outside;
          }
          li {
            margin: 0.35em 0;
            padding-left: 0.3em;
          }
          p {
            margin: 0.5em 0;
          }
          h1, h2, h3, h4, h5, h6 {
            margin: 0.8em 0 0.4em 0;
            font-weight: 600;
            color: #2b2d42;
          }
          strong {
            font-weight: 600;
            color: #ff5f6d;
          }
        </style>
      `

      container.shadowRoot.innerHTML = baseStyles + content
      // console.log(`[Wukong Shadow DOM] 套餐 ${plan.name} HTML+CSS已完整渲染`)
    }
  })
}

// {{ AURA-X: Fix - 恢复动态加载CSS，但确保导航样式优先级最高. Confirmed via zhi___(ID:1737102300). }}
// {{ AURA-X: Fix - 追踪动态加载的CSS，以便在组件卸载时移除. Confirmed via zhi___(). }}
// 存储动态加载的CSS link元素
const loadedCSSLinks = ref<HTMLLinkElement[]>([])
// 控制整页与Hero插图在主题CSS加载就绪后再显示，避免无样式文本闪烁（FOUC）
const isStylesReady = ref(false)
let isComponentUnmounted = false
let stylesReadyFallbackTimer: ReturnType<typeof setTimeout> | null = null

// 动态加载CSS文件
const loadCSS = (href: string): Promise<void> => {
  return new Promise((resolve) => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    link.setAttribute('data-wukong-theme', 'true') // 标记为wukong主题的样式
    link.onload = () => resolve()
    link.onerror = () => resolve()
    document.head.appendChild(link)
    loadedCSSLinks.value.push(link)
  })
}

// 标记主题样式就绪，展示页面并启动Hero插图入场动画
const markStylesReady = () => {
  if (isComponentUnmounted || isStylesReady.value) return
  if (stylesReadyFallbackTimer) {
    clearTimeout(stylesReadyFallbackTimer)
    stylesReadyFallbackTimer = null
  }
  requestAnimationFrame(() => {
    if (!isComponentUnmounted) {
      isStylesReady.value = true
      updateIndicatorPosition()
    }
  })
}

// 组件挂载时加载CSS和获取套餐数据
onMounted(async () => {
  // 加载Wukong主题CSS文件（页面其他部分需要）
  const cssFiles = [
    '/theme/wukong/css/bootstrap.min.css',
    '/theme/wukong/css/font-awesome.min.css',
    '/theme/wukong/css/icofont.css',
    '/theme/wukong/css/meanmenu.min.css',
    '/theme/wukong/css/slick.css',
    '/theme/wukong/css/owl.carousel.css',
    '/theme/wukong/css/magnific-popup.css',
    '/theme/wukong/css/animate.css',
    '/theme/wukong/css/animated-headlines.css',
    '/theme/wukong/css/shortcodes.css',
    '/theme/wukong/css/stylem.css',
    '/theme/wukong/css/responsive.css'
  ]

  const cssPromises = cssFiles.map(loadCSS)
  // 超时兜底，避免外部样式异常时页面一直不可见
  stylesReadyFallbackTimer = setTimeout(markStylesReady, 1500)
  Promise.all(cssPromises).then(markStylesReady)

  window.addEventListener('scroll', handleWindowScroll, { passive: true })
  handleWindowScroll()

  // 获取联系信息
  await fetchContactInfo()

  // 获取游客套餐数据
  await fetchGuestPlans()

  // {{ AURA-X: Add - 初始化指示器位置. Confirmed via zhi___(ID:1737102900). }}
  // 初始化指示器位置
  updateIndicatorPosition()
})

// {{ AURA-X: Fix - 组件卸载时移除动态加载的CSS，避免污染其他页面. Confirmed via zhi___(). }}
onUnmounted(() => {
  isComponentUnmounted = true
  window.removeEventListener('scroll', handleWindowScroll)
  if (stylesReadyFallbackTimer) {
    clearTimeout(stylesReadyFallbackTimer)
    stylesReadyFallbackTimer = null
  }
  // 移除所有动态加载的CSS文件
  loadedCSSLinks.value.forEach(link => {
    if (link.parentNode) {
      link.parentNode.removeChild(link)
    }
  })
  loadedCSSLinks.value = []
})
</script>

<style scoped>
/* {{ AURA-X: Fix - 恢复原始样式，使用外部CSS. Confirmed via zhi___(ID:1737102500). }} */
.wukong-theme {
  font-family: 'Roboto', sans-serif;
  opacity: 0;
  visibility: hidden;
}

.wukong-theme.is-styles-ready {
  opacity: 1;
  visibility: visible;
  transition: opacity 0.2s ease-out;
}

/* 悟空专属三段式现代顶栏（脱离 Bootstrap 旧 navbar 样式冲突） */
.wukong-theme .wukong-header {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  z-index: 1000 !important;
  background: linear-gradient(90deg, rgba(255, 95, 109, 0.94) 0%, rgba(255, 142, 107, 0.94) 55%, rgba(255, 178, 112, 0.94) 100%) !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.18) !important;
  box-shadow: 0 4px 20px rgba(185, 45, 62, 0.14) !important;
  transition: box-shadow 0.25s ease, background 0.25s ease !important;
}

.wukong-theme .wukong-header.is-scrolled {
  background: linear-gradient(90deg, rgba(255, 95, 109, 0.98) 0%, rgba(255, 138, 104, 0.98) 55%, rgba(255, 174, 108, 0.98) 100%) !important;
  box-shadow: 0 8px 28px rgba(185, 45, 62, 0.24) !important;
}

.wukong-theme .wukong-header-inner {
  max-width: 1170px !important;
  height: 68px !important;
  margin: 0 auto !important;
  padding: 0 20px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 20px !important;
}

/* 左侧品牌标识 */
.wukong-theme .wukong-brand {
  display: inline-flex !important;
  align-items: center !important;
  gap: 10px !important;
  text-decoration: none !important;
  flex-shrink: 0 !important;
  transition: opacity 0.2s ease !important;
}

.wukong-theme .wukong-brand:hover {
  opacity: 0.92 !important;
  text-decoration: none !important;
}

.wukong-theme .wukong-brand-mark {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 34px !important;
  height: 34px !important;
  border-radius: 10px !important;
  background: rgba(255, 255, 255, 0.2) !important;
  border: 1px solid rgba(255, 255, 255, 0.38) !important;
  color: #ffffff !important;
  font-size: 16px !important;
  font-weight: 800 !important;
  letter-spacing: 0 !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
}

.wukong-theme .wukong-brand-name {
  color: #ffffff !important;
  font-size: 21px !important;
  font-weight: 700 !important;
  letter-spacing: -0.02em !important;
  line-height: 1 !important;
}

/* 中间锚点导航轨（统一 10px 几何圆角体系） */
.wukong-theme .wukong-nav-pills {
  display: inline-flex !important;
  align-items: center !important;
  gap: 4px !important;
  padding: 4px !important;
  border-radius: 12px !important;
  background: rgba(255, 255, 255, 0.14) !important;
  border: 1px solid rgba(255, 255, 255, 0.22) !important;
}

.wukong-theme .wukong-nav-link {
  display: inline-flex !important;
  align-items: center !important;
  padding: 6px 15px !important;
  border-radius: 8px !important;
  color: rgba(255, 255, 255, 0.9) !important;
  font-size: 14px !important;
  font-weight: 500 !important;
  line-height: 1.2 !important;
  text-decoration: none !important;
  white-space: nowrap !important;
  opacity: 1 !important;
  transition: background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease !important;
}

.wukong-theme .wukong-nav-link:hover {
  background: rgba(255, 255, 255, 0.18) !important;
  color: #ffffff !important;
  text-decoration: none !important;
  opacity: 1 !important;
}

.wukong-theme .wukong-nav-link.is-active {
  background: rgba(255, 255, 255, 0.26) !important;
  color: #ffffff !important;
  font-weight: 600 !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
  opacity: 1 !important;
}

/* 右侧语言切换与登录注册入口 */
.wukong-theme .wukong-header-actions {
  display: inline-flex !important;
  align-items: center !important;
  gap: 10px !important;
  flex-shrink: 0 !important;
}

.wukong-theme .wukong-header-divider {
  width: 1px !important;
  height: 18px !important;
  background: rgba(255, 255, 255, 0.32) !important;
  margin: 0 2px !important;
}

.wukong-theme .wukong-btn-ghost {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  height: 36px !important;
  padding: 0 16px !important;
  border-radius: 10px !important;
  background: rgba(255, 255, 255, 0.14) !important;
  border: 1px solid rgba(255, 255, 255, 0.42) !important;
  color: #ffffff !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  line-height: 1 !important;
  text-decoration: none !important;
  white-space: nowrap !important;
  transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.2s ease !important;
}

.wukong-theme .wukong-btn-ghost:hover {
  background: rgba(255, 255, 255, 0.26) !important;
  border-color: rgba(255, 255, 255, 0.78) !important;
  color: #ffffff !important;
  text-decoration: none !important;
}

.wukong-theme .wukong-btn-primary {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  height: 36px !important;
  padding: 0 18px !important;
  border-radius: 10px !important;
  background: linear-gradient(135deg, #ff5364 0%, #ff6f6b 100%) !important;
  border: 1px solid rgba(255, 255, 255, 0.45) !important;
  color: #ffffff !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  letter-spacing: 0.3px !important;
  line-height: 1 !important;
  text-decoration: none !important;
  white-space: nowrap !important;
  box-shadow: 0 4px 14px rgba(196, 40, 58, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.28) !important;
  transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease, border-color 0.2s ease !important;
}

.wukong-theme .wukong-btn-primary:hover {
  color: #ffffff !important;
  border-color: rgba(255, 255, 255, 0.75) !important;
  filter: brightness(1.05) !important;
  transform: translateY(-1px) !important;
  box-shadow: 0 8px 20px rgba(196, 40, 58, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
  text-decoration: none !important;
}

/* 移动端控制区与抽屉 */
.wukong-theme .wukong-mobile-controls {
  display: none !important;
  align-items: center !important;
  gap: 10px !important;
}

.wukong-theme .wukong-menu-toggle {
  display: inline-flex !important;
  flex-direction: column !important;
  justify-content: center !important;
  align-items: center !important;
  gap: 5px !important;
  width: 36px !important;
  height: 36px !important;
  padding: 0 !important;
  border-radius: 10px !important;
  background: rgba(255, 255, 255, 0.16) !important;
  border: 1px solid rgba(255, 255, 255, 0.35) !important;
  cursor: pointer !important;
  outline: none !important;
}

.wukong-theme .wukong-menu-line {
  width: 18px !important;
  height: 2px !important;
  border-radius: 2px !important;
  background: #ffffff !important;
  transition: transform 0.2s ease, opacity 0.2s ease !important;
}

.wukong-theme .wukong-menu-line.is-open:nth-child(1) {
  transform: translateY(7px) rotate(45deg) !important;
}

.wukong-theme .wukong-menu-line.is-open:nth-child(2) {
  opacity: 0 !important;
}

.wukong-theme .wukong-menu-line.is-open:nth-child(3) {
  transform: translateY(-7px) rotate(-45deg) !important;
}

.wukong-theme .wukong-mobile-drawer {
  padding: 12px 20px 18px !important;
  background: linear-gradient(135deg, rgba(255, 95, 109, 0.98) 0%, rgba(255, 160, 108, 0.98) 100%) !important;
  border-top: 1px solid rgba(255, 255, 255, 0.2) !important;
  box-shadow: 0 14px 28px rgba(175, 35, 52, 0.24) !important;
}

.wukong-theme .wukong-mobile-nav {
  display: flex !important;
  flex-direction: column !important;
  gap: 6px !important;
  margin-bottom: 14px !important;
}

.wukong-theme .wukong-mobile-link {
  display: block !important;
  padding: 10px 14px !important;
  border-radius: 10px !important;
  color: rgba(255, 255, 255, 0.92) !important;
  font-size: 15px !important;
  font-weight: 500 !important;
  text-decoration: none !important;
}

.wukong-theme .wukong-mobile-link.is-active,
.wukong-theme .wukong-mobile-link:hover {
  background: rgba(255, 255, 255, 0.2) !important;
  color: #ffffff !important;
  font-weight: 600 !important;
}

.wukong-theme .wukong-mobile-actions {
  display: grid !important;
  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  gap: 10px !important;
}

.wukong-theme .wukong-mobile-actions > :only-child {
  grid-column: 1 / -1 !important;
}

@media (max-width: 991px) {
  .wukong-theme .wukong-nav-pills,
  .wukong-theme .wukong-header-actions {
    display: none !important;
  }

  .wukong-theme .wukong-mobile-controls {
    display: inline-flex !important;
  }
}

/* 确保图片响应式 */
.wukong-theme img {
  max-width: 100%;
  height: auto;
}

/* Hero插图左侧滑入动画：默认隐藏在左侧外部，待外部CSS就绪后播放，避免闪烁 */
@keyframes wukongSlideInLeft {
  0% {
    opacity: 0;
    transform: translate3d(-100%, 0, 0);
  }
  15% {
    opacity: 1;
  }
  100% {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

.wukong-theme .slide-animation {
  position: absolute;
  opacity: 0;
  transform: translate3d(-100%, 0, 0);
  will-change: transform, opacity;
}

.wukong-theme .slide-animation.is-animated {
  animation: wukongSlideInLeft 1.2s cubic-bezier(0.22, 1, 0.36, 1) 0.15s both;
}

@media (prefers-reduced-motion: reduce) {
  .wukong-theme .slide-animation,
  .wukong-theme .slide-animation.is-animated {
    opacity: 1;
    transform: none;
    animation: none;
  }
}

/* 移除service-icon相关样式，因为没有图片 */
.wukong-theme .service-icon {
  display: none;
}

/* 确保Tab内容正确显示/隐藏 */
.wukong-theme .tab-pane {
  display: block !important;
}

.wukong-theme .tab-pane[style*="display: none"] {
  display: none !important;
}

/* 套餐特性显示优化 */
.wukong-theme .plan-feature-item {
  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  text-align: left !important;
  padding: 10px 0 !important;
  border-bottom: 1px dashed rgba(255, 95, 109, 0.14) !important;
  line-height: 1.5 !important;
}

.wukong-theme .plan-feature-item:last-child {
  border-bottom: none !important;
}

.wukong-theme .feature-icon {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 18px !important;
  height: 18px !important;
  border-radius: 50% !important;
  background: rgba(255, 95, 109, 0.12) !important;
  color: #ff5f6d !important;
  font-weight: 700 !important;
  margin-right: 10px !important;
  font-size: 11px !important;
  flex-shrink: 0 !important;
}

.wukong-theme .feature-text {
  flex: 1 !important;
  font-size: 14px !important;
  line-height: 1.5 !important;
  color: #555 !important;
}

.wukong-theme .feature-text strong {
  color: #2b2d42 !important;
  font-weight: 600 !important;
}

/* 加载状态和错误状态样式优化 */
.wukong-theme .loading-plans {
  background: rgba(255, 255, 255, 0.95) !important;
  border-radius: 14px !important;
  margin: 20px 0 !important;
  box-shadow: 0 8px 24px rgba(255, 95, 109, 0.08) !important;
}

.wukong-theme .error-plans {
  border: 1px solid rgba(255, 95, 109, 0.25) !important;
  border-radius: 14px !important;
  box-shadow: 0 8px 24px rgba(255, 95, 109, 0.08) !important;
}

/* 套餐卡片居中对称与等高布局 */
.wukong-theme .pricing-area .pricing-cards-row {
  display: flex !important;
  flex-wrap: wrap !important;
  justify-content: center !important;
  align-items: stretch !important;
  row-gap: 28px !important;
}

.wukong-theme .pricing-area .pricing-cards-row::before,
.wukong-theme .pricing-area .pricing-cards-row::after {
  display: none !important;
  content: none !important;
}

.wukong-theme .pricing-area .pricing-card-col {
  display: flex !important;
  flex-direction: column !important;
  float: none !important;
}

@media (max-width: 767px) {
  .wukong-theme .pricing-area .pricing-card-col {
    width: 100% !important;
  }
}

/* 悟空主题风格套餐卡片 */
.wukong-theme .pricing-single {
  position: relative !important;
  overflow: hidden !important;
  height: 100% !important;
  display: flex !important;
  flex-direction: column !important;
  justify-content: space-between !important;
  padding: 36px 26px 28px !important;
  margin-bottom: 0 !important;
  background: #ffffff !important;
  color: #2b2d42 !important;
  border-radius: 18px !important;
  border: 1px solid rgba(255, 95, 109, 0.14) !important;
  box-shadow: 0 12px 34px rgba(31, 41, 55, 0.06) !important;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease, border-color 0.3s ease !important;
}

.wukong-theme .pricing-single::before {
  content: '' !important;
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  height: 4px !important;
  background: linear-gradient(90deg, #ff5f6d 0%, #ffb270 100%) !important;
}

.wukong-theme .pricing-single:hover,
.wukong-theme .pricing-single.active {
  background: #ffffff !important;
  color: #2b2d42 !important;
  transform: translateY(-6px) !important;
  border-color: rgba(255, 95, 109, 0.42) !important;
  box-shadow: 0 20px 44px rgba(255, 95, 109, 0.16) !important;
}

.wukong-theme .price-titel h4,
.wukong-theme .pricing-single:hover .price-titel h4,
.wukong-theme .pricing-single.active .price-titel h4 {
  margin: 0 !important;
  font-size: 20px !important;
  font-weight: 700 !important;
  letter-spacing: 0.5px !important;
  color: #2b2d42 !important;
}

.wukong-theme .pricing-price {
  display: flex !important;
  align-items: baseline !important;
  justify-content: center !important;
  gap: 3px !important;
  padding: 18px 0 22px !important;
  margin-bottom: 22px !important;
  border-bottom: 1px solid rgba(255, 95, 109, 0.12) !important;
}

.wukong-theme .pricing-price .price-currency,
.wukong-theme .pricing-single:hover .pricing-price .price-currency {
  display: inline !important;
  padding: 0 !important;
  font-size: 22px !important;
  font-weight: 600 !important;
  color: #ff5f6d !important;
  line-height: 1 !important;
}

.wukong-theme .pricing-price .price-amount,
.wukong-theme .pricing-single:hover .pricing-price .price-amount {
  display: inline !important;
  padding: 0 !important;
  font-size: 44px !important;
  font-weight: 700 !important;
  letter-spacing: -1px !important;
  color: #2b2d42 !important;
  line-height: 1 !important;
}

.wukong-theme .pricing-price .price-billing,
.wukong-theme .pricing-single:hover .pricing-price .price-billing {
  display: inline !important;
  padding: 0 !important;
  margin-left: 3px !important;
  font-size: 14px !important;
  font-weight: 500 !important;
  color: #8c92a4 !important;
  line-height: 1 !important;
}

.wukong-theme .price-decs {
  flex: 1 !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: stretch !important;
  padding: 0 0 24px !important;
  overflow-y: auto !important;
}

.wukong-theme .plan-rich-content {
  width: 100% !important;
}

.wukong-theme .price-decs ul {
  width: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
  list-style: none !important;
}

.wukong-theme .pricing-single:hover .price-decs ul li,
.wukong-theme .pricing-single.active .price-decs ul li {
  color: #555 !important;
}

/* 立即订购按钮：统一悟空珊瑚红橙渐变风格 */
.wukong-theme .ordr-btn {
  width: 100% !important;
  margin-top: auto !important;
}

.wukong-theme .ordr-btn > a,
.wukong-theme .pricing-single:hover .ordr-btn > a,
.wukong-theme .pricing-single.active .ordr-btn > a {
  display: block !important;
  width: 100% !important;
  padding: 13px 24px !important;
  border-radius: 12px !important;
  background: linear-gradient(135deg, #ff5f6d 0%, #ff9966 100%) !important;
  color: #ffffff !important;
  font-size: 15px !important;
  font-weight: 600 !important;
  letter-spacing: 1px !important;
  text-decoration: none !important;
  box-shadow: 0 8px 20px rgba(255, 95, 109, 0.28) !important;
  opacity: 1 !important;
  transition: transform 0.25s ease, box-shadow 0.25s ease, filter 0.25s ease !important;
}

.wukong-theme .ordr-btn > a:hover,
.wukong-theme .pricing-single:hover .ordr-btn > a:hover {
  opacity: 1 !important;
  color: #ffffff !important;
  filter: brightness(1.04) !important;
  transform: translateY(-2px) !important;
  box-shadow: 0 12px 26px rgba(255, 95, 109, 0.38) !important;
}

/* 套餐类型切换Tab：统一悟空珊瑚红橙胶囊风格 */
.wukong-theme .plan-type-tabs-wrapper {
  display: flex !important;
  justify-content: center !important;
  margin-bottom: 44px !important;
}

.wukong-theme .plan-type-tabs {
  position: relative !important;
  display: inline-flex !important;
  align-items: center !important;
  gap: 6px !important;
  padding: 5px !important;
  background: #fff6f6 !important;
  border: 1px solid rgba(255, 95, 109, 0.18) !important;
  border-radius: 999px !important;
  box-shadow: 0 8px 24px rgba(255, 95, 109, 0.08) !important;
}

/* 滑动背景指示器 */
.wukong-theme .tab-indicator {
  position: absolute !important;
  top: 5px !important;
  bottom: 5px !important;
  border-radius: 999px !important;
  background: linear-gradient(135deg, #ff5f6d 0%, #ffb270 100%) !important;
  box-shadow: 0 6px 16px rgba(255, 95, 109, 0.32) !important;
  transition: left 0.3s cubic-bezier(0.4, 0, 0.2, 1), width 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
  z-index: 1 !important;
}

.wukong-theme .plan-type-tab {
  position: relative !important;
  z-index: 2 !important;
  display: inline-flex !important;
  align-items: center !important;
  padding: 10px 24px !important;
  border: none !important;
  background: transparent !important;
  color: #6b7280 !important;
  font-size: 15px !important;
  font-weight: 600 !important;
  border-radius: 999px !important;
  cursor: pointer !important;
  transition: color 0.25s ease !important;
  outline: none !important;
}

.wukong-theme .plan-type-tab:hover {
  color: #ff5f6d !important;
}

.wukong-theme .plan-type-tab.active,
.wukong-theme .plan-type-tab.active:hover {
  color: #ffffff !important;
}

.wukong-theme .tab-count {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  min-width: 20px !important;
  height: 20px !important;
  margin-left: 8px !important;
  padding: 0 6px !important;
  background: rgba(255, 95, 109, 0.12) !important;
  color: #ff5f6d !important;
  border-radius: 999px !important;
  font-size: 12px !important;
  font-weight: 700 !important;
  transition: background-color 0.25s ease, color 0.25s ease !important;
}

.wukong-theme .plan-type-tab.active .tab-count {
  background: rgba(255, 255, 255, 0.25) !important;
  color: #ffffff !important;
}

/* Shadow DOM容器 */
.wukong-theme .shadow-html-container {
  width: 100% !important;
  padding: 0 !important;
  text-align: left !important;
}

/* 页脚共用联系我们按钮 */
.wukong-theme .wukong-contact-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}

.wukong-theme .wukong-contact-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(255, 95, 109, 0.25);
  color: #334155 !important;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none !important;
  transition: all 0.2s ease;
}

.wukong-theme .wukong-contact-pill:hover {
  border-color: #ff5f6d;
  color: #ff5f6d !important;
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(255, 95, 109, 0.16);
}

.wukong-theme {
  width: 100%;
  max-width: 100vw;
  overflow-x: hidden;
  overflow-x: clip;
  padding-bottom: env(safe-area-inset-bottom, 0px);
}

.wukong-theme .wk-mobile-expand {
  display: none;
}

.wukong-theme .wk-collapsible-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
}

@media (max-width: 767px) {
  .wukong-theme .wk-mobile-summary {
    cursor: pointer;
    padding-bottom: 10px;
  }

  .wukong-theme .wk-title-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 0 18px;
  }

  .wukong-theme .wk-mobile-expand {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    border-radius: 999px;
    border: 1px solid rgba(255, 95, 109, 0.3);
    background: rgba(255, 95, 109, 0.1);
    color: #ff5f6d;
    font-size: 12px;
    font-weight: 600;
  }

  .wukong-theme .wk-chevron {
    display: inline-block;
    transition: transform 0.22s ease;
  }

  .wukong-theme .wk-chevron.is-rotated {
    transform: rotate(180deg);
  }

  .wukong-theme .wk-collapsible-detail {
    display: none;
  }

  .wukong-theme .pricing-single.is-mobile-expanded .wk-collapsible-detail {
    display: flex;
    padding-top: 12px;
    border-top: 1px solid rgba(0, 0, 0, 0.06);
  }
}
</style>
