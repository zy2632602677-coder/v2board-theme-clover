import type { Plan } from '@/api/client'

export type PurchasePeriodKey =
  | 'month'
  | 'quarter'
  | 'half_year'
  | 'year'
  | 'two_year'
  | 'three_year'
  | 'onetime'

export type PeriodBadgeTone = 'none' | 'recommend' | 'hot'

export interface PlanPeriodOption {
  key: PurchasePeriodKey
  cycle: string
  label: string
  price: number
  months: number | null
  monthlyEquivalentCents: number | null
  monthlyEquivalentText: string
  savedCents: number
  isBuy10Get2: boolean
  badgeText: string
  badgeTone: PeriodBadgeTone
  activeSubline: string
}

export interface PlanPromoAnchor {
  key: PurchasePeriodKey
  label: string
  monthlyText: string
  tagText: string
  summaryText: string
  tone: 'recommend' | 'hot'
}

interface PeriodSpec {
  key: PurchasePeriodKey
  field: keyof Plan
  cycle: string
  i18nKey: string
  months: number | null
}

const PERIOD_SPECS: PeriodSpec[] = [
  { key: 'month', field: 'month_price', cycle: 'month_price', i18nKey: 'app.period.month_price', months: 1 },
  { key: 'quarter', field: 'quarter_price', cycle: 'quarter_price', i18nKey: 'app.period.quarter_price', months: 3 },
  { key: 'half_year', field: 'half_year_price', cycle: 'half_year_price', i18nKey: 'app.period.half_year_price', months: 6 },
  { key: 'year', field: 'year_price', cycle: 'year_price', i18nKey: 'app.period.year_price', months: 12 },
  { key: 'two_year', field: 'two_year_price', cycle: 'two_year_price', i18nKey: 'app.period.two_year_price', months: 24 },
  { key: 'three_year', field: 'three_year_price', cycle: 'three_year_price', i18nKey: 'app.period.three_year_price', months: 36 },
  { key: 'onetime', field: 'onetime_price', cycle: 'onetime_price', i18nKey: 'app.period.onetime_price', months: null }
]

const FALLBACK_LABELS: Record<PurchasePeriodKey, { zhCN: string; zhTW: string; enUS: string }> = {
  month: { zhCN: '月付', zhTW: '月付', enUS: 'Monthly' },
  quarter: { zhCN: '季付', zhTW: '季付', enUS: 'Quarterly' },
  half_year: { zhCN: '半年付', zhTW: '半年付', enUS: 'Half-Year' },
  year: { zhCN: '年付', zhTW: '年付', enUS: 'Yearly' },
  two_year: { zhCN: '两年付', zhTW: '兩年付', enUS: '2-Year' },
  three_year: { zhCN: '三年付', zhTW: '三年付', enUS: '3-Year' },
  onetime: { zhCN: '一次性', zhTW: '一次性', enUS: 'One-Time' }
}

// 允许 10.2 倍以内浮点与尾数微差（覆盖轻享 9.88 / 畅享 9.93 / 尊享 9.96 / 旗舰 10.01）
export const BUY_10_GET_2_MAX_MONTH_RATIO = 10.2

export function normalizeCents(raw: number | null | undefined): number | null {
  if (raw === null || raw === undefined || !Number.isFinite(Number(raw))) return null
  return Math.round(Number(raw))
}

export function formatYuan(cents: number): string {
  return (cents / 100).toFixed(2)
}

export function formatCompactYuan(cents: number): string {
  const fixed = (cents / 100).toFixed(2)
  return fixed.replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')
}

function resolveCopy(locale: string) {
  if (locale === 'en-US') {
    return {
      isEn: true,
      isTw: false,
      monthUnit: '/mo',
      equivPrefix: '≈ ¥',
      recommended: 'Popular',
      buy10Get2Short: '2 Mos Free',
      buy10Get2Long: 'Pay 10 mos, get 2 free',
      savePrefix: 'Save ¥',
      savePct: (pct: number) => `-${pct}%`,
      longerCheaper: 'Longer plans save more'
    }
  }
  if (locale === 'zh-TW') {
    return {
      isEn: false,
      isTw: true,
      monthUnit: '/月',
      equivPrefix: '折合 ¥',
      recommended: '推薦',
      buy10Get2Short: '買10送2',
      buy10Get2Long: '買10個月送2個月',
      savePrefix: '立省 ¥',
      savePct: (pct: number) => `省${pct}%`,
      longerCheaper: '週期越長越划算'
    }
  }
  return {
    isEn: false,
    isTw: false,
    monthUnit: '/月',
    equivPrefix: '折合 ¥',
    recommended: '推荐',
    buy10Get2Short: '买10送2',
    buy10Get2Long: '买10个月送2个月',
    savePrefix: '立省 ¥',
    savePct: (pct: number) => `省${pct}%`,
    longerCheaper: '周期越长越划算'
  }
}

export function getPromoHeadline(locale: string = 'zh-CN'): string {
  return resolveCopy(locale).longerCheaper
}

export function getConfiguredPlanPeriods(
  plan: Plan | null | undefined,
  tString?: (key: string) => string,
  locale: string = 'zh-CN'
): PlanPeriodOption[] {
  if (!plan) return []
  const copy = resolveCopy(locale)
  const monthPrice = normalizeCents(plan.month_price)
  const options: PlanPeriodOption[] = []

  for (const spec of PERIOD_SPECS) {
    const price = normalizeCents(plan[spec.field] as number | null | undefined)
    if (price === null) continue

    const translated = tString ? tString(spec.i18nKey) : ''
    const fallback = copy.isEn
      ? FALLBACK_LABELS[spec.key].enUS
      : copy.isTw
        ? FALLBACK_LABELS[spec.key].zhTW
        : FALLBACK_LABELS[spec.key].zhCN
    const label = translated && translated !== spec.i18nKey ? translated : fallback

    const months = spec.months
    const monthlyEquivalentCents =
      months !== null && months >= 2 && price > 0 ? price / months : null
    const monthlyEquivalentText =
      monthlyEquivalentCents !== null
        ? `${copy.equivPrefix}${formatYuan(monthlyEquivalentCents)}${copy.monthUnit}`
        : ''

    const hasMonthlyBaseline =
      monthPrice !== null && monthPrice > 0 && months !== null && months >= 2 && price > 0
    const fullMonthlyTotal = hasMonthlyBaseline ? monthPrice * months : 0
    const savedCents = hasMonthlyBaseline ? Math.max(0, fullMonthlyTotal - price) : 0
    const savedPct =
      hasMonthlyBaseline && savedCents > 0
        ? Math.round((savedCents / fullMonthlyTotal) * 100)
        : 0

    const isBuy10Get2 =
      spec.key === 'year' &&
      hasMonthlyBaseline &&
      price < fullMonthlyTotal &&
      price / monthPrice <= BUY_10_GET_2_MAX_MONTH_RATIO

    let badgeText = ''
    let badgeTone: PeriodBadgeTone = 'none'

    if (isBuy10Get2) {
      badgeText = copy.buy10Get2Short
      badgeTone = 'hot'
    } else if (spec.key === 'quarter' && savedCents > 0) {
      badgeText = copy.recommended
      badgeTone = 'recommend'
    } else if (spec.key === 'year' && savedCents > 0) {
      badgeText = savedPct >= 5 ? copy.savePct(savedPct) : `${copy.savePrefix}${formatCompactYuan(savedCents)}`
      badgeTone = 'hot'
    } else if (months !== null && months >= 6 && savedCents > 0 && savedPct >= 5) {
      badgeText = copy.savePct(savedPct)
      badgeTone = 'recommend'
    }

    let activeSubline = ''
    if (monthlyEquivalentText) {
      if (isBuy10Get2) {
        activeSubline =
          savedCents > 0
            ? `${monthlyEquivalentText} · ${copy.buy10Get2Long}，${copy.savePrefix}${formatCompactYuan(savedCents)}`
            : `${monthlyEquivalentText} · ${copy.buy10Get2Long}`
      } else if (savedCents > 0) {
        activeSubline = `${monthlyEquivalentText} · ${copy.savePrefix}${formatCompactYuan(savedCents)}`
      } else {
        activeSubline = monthlyEquivalentText
      }
    }

    options.push({
      key: spec.key,
      cycle: spec.cycle,
      label,
      price,
      months,
      monthlyEquivalentCents,
      monthlyEquivalentText,
      savedCents,
      isBuy10Get2,
      badgeText,
      badgeTone,
      activeSubline
    })
  }

  return options
}

export function getDefaultPlanPeriodKey(plan: Plan | null | undefined): PurchasePeriodKey | '' {
  const options = getConfiguredPlanPeriods(plan)
  if (options.length === 0) return ''
  const monthly = options.find(item => item.key === 'month')
  return monthly ? monthly.key : options[0].key
}

export function getPlanPromoAnchors(
  plan: Plan | null | undefined,
  tString?: (key: string) => string,
  locale: string = 'zh-CN'
): PlanPromoAnchor[] {
  const options = getConfiguredPlanPeriods(plan, tString, locale)
  if (options.length <= 1) return []

  const copy = resolveCopy(locale)
  const anchors: PlanPromoAnchor[] = []

  const quarter = options.find(o => o.key === 'quarter' && o.monthlyEquivalentCents !== null)
  const year = options.find(o => o.key === 'year' && o.monthlyEquivalentCents !== null)

  if (quarter) {
    const tagText = quarter.savedCents > 0 ? `${copy.savePrefix}${formatCompactYuan(quarter.savedCents)}` : copy.recommended
    anchors.push({
      key: 'quarter',
      label: quarter.label,
      monthlyText: quarter.monthlyEquivalentText,
      tagText,
      summaryText: `${quarter.label}${quarter.monthlyEquivalentText}`,
      tone: 'recommend'
    })
  }

  if (year) {
    const tagText = year.isBuy10Get2
      ? copy.buy10Get2Long
      : year.savedCents > 0
        ? `${copy.savePrefix}${formatCompactYuan(year.savedCents)}`
        : ''
    const summaryText = year.isBuy10Get2
      ? `${year.label}${copy.buy10Get2Long}，${year.monthlyEquivalentText}`
      : tagText
        ? `${year.label}${year.monthlyEquivalentText}（${tagText}）`
        : `${year.label}${year.monthlyEquivalentText}`
    anchors.push({
      key: 'year',
      label: year.label,
      monthlyText: year.monthlyEquivalentText,
      tagText,
      summaryText,
      tone: 'hot'
    })
  }

  // 若后台未配季付和年付，但配了半年/两年/三年等长周期，则兜底展示最长多月周期锚点
  if (anchors.length === 0) {
    const multiMonth = options.filter(o => o.months !== null && o.months >= 2 && o.monthlyEquivalentCents !== null)
    const longest = multiMonth[multiMonth.length - 1]
    if (longest) {
      const tagText = longest.savedCents > 0 ? `${copy.savePrefix}${formatCompactYuan(longest.savedCents)}` : ''
      anchors.push({
        key: longest.key,
        label: longest.label,
        monthlyText: longest.monthlyEquivalentText,
        tagText,
        summaryText: tagText
          ? `${longest.label}${longest.monthlyEquivalentText}（${tagText}）`
          : `${longest.label}${longest.monthlyEquivalentText}`,
        tone: 'recommend'
      })
    }
  }

  return anchors
}
