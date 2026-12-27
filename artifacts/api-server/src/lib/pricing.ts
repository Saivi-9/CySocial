export type BillingCycle = "monthly" | "yearly";
export type SupportedLocale = "tr" | "en" | "ru" | "ar";

export interface AgencyPackageDefinition {
  id: "starter" | "growth" | "enterprise";
  name: Record<SupportedLocale, string>;
  monthlyPrice: number;
  yearlyPrice: number;
  currency: "TRY";
  currencySymbol: "₺";
  popular: boolean;
  socialAccountsLimit: number | null;
  monthlyPostsLimit: number | null;
  featuresCount: number;
}

export interface AgencyPackageView extends AgencyPackageDefinition {
  billing: BillingCycle;
  effectiveMonthlyPrice: number;
  annualTotal: number;
  annualSavings: number;
  annualDiscountPct: number;
}

export interface PackageComparisonRow {
  id: AgencyPackageDefinition["id"];
  localizedName: string;
  popular: boolean;
  effectiveMonthlyPrice: number;
  annualTotal: number;
  annualSavings: number;
  annualDiscountPct: number;
  socialAccountsLimit: number | null;
  monthlyPostsLimit: number | null;
  featuresCount: number;
  pricePerPost: number | null;
}

export interface PackageComparisonResult {
  billing: BillingCycle;
  locale: SupportedLocale;
  totalCompared: number;
  recommendedId: AgencyPackageDefinition["id"] | null;
  lowestEffectiveMonthlyPrice: number;
  highestEffectiveMonthlyPrice: number;
  maxAnnualSavings: number;
  packages: PackageComparisonRow[];
}

export interface PackageRecommendationCriteria {
  socialAccounts: number;
  monthlyPosts: number;
  maxMonthlyBudget: number | null;
}

export interface PackageRecommendationResult {
  billing: BillingCycle;
  locale: SupportedLocale;
  criteria: PackageRecommendationCriteria;
  recommended: PackageComparisonRow | null;
  withinBudget: boolean;
  fallbackReason: string | null;
}

export interface PackageQuoteResult {
  id: AgencyPackageDefinition["id"];
  localizedName: string;
  locale: SupportedLocale;
  billing: BillingCycle;
  currency: "TRY";
  currencySymbol: "₺";
  months: number;
  unitMonthlyPrice: number;
  subtotal: number;
  taxRatePct: number;
  taxAmount: number;
  total: number;
  savingsVsMonthly: number;
}

export type PackageChangeDirection = "upgrade" | "downgrade" | "same";

export interface PackageUpgradeEstimate {
  fromId: AgencyPackageDefinition["id"];
  fromLocalizedName: string;
  toId: AgencyPackageDefinition["id"];
  toLocalizedName: string;
  locale: SupportedLocale;
  billing: BillingCycle;
  currency: "TRY";
  currencySymbol: "₺";
  direction: PackageChangeDirection;
  remainingMonths: number;
  monthlyPriceDelta: number;
  annualPriceDelta: number;
  proratedDelta: number;
  additionalSocialAccounts: number | "unlimited" | null;
  additionalMonthlyPosts: number | "unlimited" | null;
  additionalFeaturesCount: number;
}

export interface PackageBundleEstimate {
  id: AgencyPackageDefinition["id"];
  localizedName: string;
  locale: SupportedLocale;
  billing: BillingCycle;
  currency: "TRY";
  currencySymbol: "₺";
  quantity: number;
  months: number;
  bundleDiscountPct: number;
  unitMonthlyPrice: number;
  discountedUnitMonthlyPrice: number;
  baseSubtotal: number;
  bundleDiscountAmount: number;
  subtotal: number;
  taxRatePct: number;
  taxAmount: number;
  total: number;
  totalSavingsVsMonthly: number;
  totalSocialAccountsLimit: number | null;
  totalMonthlyPostsLimit: number | null;
}

export interface PackageCampaignBudgetEstimate {
  id: AgencyPackageDefinition["id"];
  localizedName: string;
  locale: SupportedLocale;
  billing: BillingCycle;
  currency: "TRY";
  currencySymbol: "₺";
  months: number;
  taxRatePct: number;
  monthlyRetainerExVat: number;
  retainerTaxAmount: number;
  monthlyRetainerIncVat: number;
  monthlyAdSpend: number;
  totalMonthlyOutlay: number;
  totalCampaignBudget: number;
  adSpendSharePct: number;
  effectiveCostPerPostIncAds: number | null;
}

export interface PackageAnnualComparison {
  id: AgencyPackageDefinition["id"];
  localizedName: string;
  locale: SupportedLocale;
  currency: "TRY";
  currencySymbol: "₺";
  taxRatePct: number;
  monthlyUnitPriceExVat: number;
  yearlyUnitPriceExVat: number;
  monthlyAnnualTotalIncVat: number;
  yearlyAnnualTotalIncVat: number;
  annualSavingsIncVat: number;
  annualDiscountPct: number;
  effectiveFreeMonths: number;
  breakEvenMonth: number;
}

export interface PackagePostEfficiencyRow {
  id: AgencyPackageDefinition["id"];
  localizedName: string;
  effectiveMonthlyPrice: number;
  monthlyPostsLimit: number | null;
  socialAccountsLimit: number | null;
  costPerMonthlyPost: number | null;
  costPerSocialAccount: number | null;
}

export interface PackagePostEfficiencyResult {
  billing: BillingCycle;
  locale: SupportedLocale;
  currency: "TRY";
  currencySymbol: "₺";
  bestCostPerPostId: AgencyPackageDefinition["id"] | null;
  packages: PackagePostEfficiencyRow[];
}

export interface PackageCapacityFitRow {
  id: AgencyPackageDefinition["id"];
  localizedName: string;
  effectiveMonthlyPrice: number;
  fitsAccounts: boolean;
  fitsPosts: boolean;
  fitsAllRequirements: boolean;
  accountUtilizationPct: number | null;
  postUtilizationPct: number | null;
}

export interface PackageCapacityEvaluation {
  billing: BillingCycle;
  locale: SupportedLocale;
  accountsNeeded: number;
  monthlyPostsNeeded: number;
  recommendedPackageId: AgencyPackageDefinition["id"];
  fitsAnyCappedTier: boolean;
  packages: PackageCapacityFitRow[];
}

export interface PackageOverageProjection {
  id: AgencyPackageDefinition["id"];
  localizedName: string;
  billing: BillingCycle;
  locale: SupportedLocale;
  accountsNeeded: number;
  monthlyPostsNeeded: number;
  accountOverage: number;
  postOverage: number;
  exceedsTierLimits: boolean;
  recommendedTierId: AgencyPackageDefinition["id"];
  recommendedAction: "stay" | "upgrade" | "unlimited-fit";
}

const SUPPORTED_PACKAGE_LOCALES: readonly SupportedLocale[] = ["tr", "en", "ru", "ar"];

export const AGENCY_PACKAGES: readonly AgencyPackageDefinition[] = [
  {
    id: "starter",
    name: { tr: "Başlangıç", en: "Starter", ru: "Стартер", ar: "البداية" },
    monthlyPrice: 1500,
    yearlyPrice: 1050,
    currency: "TRY",
    currencySymbol: "₺",
    popular: false,
    socialAccountsLimit: 2,
    monthlyPostsLimit: 12,
    featuresCount: 4,
  },
  {
    id: "growth",
    name: { tr: "Büyüme", en: "Growth", ru: "Рост", ar: "النمو" },
    monthlyPrice: 3500,
    yearlyPrice: 2450,
    currency: "TRY",
    currencySymbol: "₺",
    popular: true,
    socialAccountsLimit: 4,
    monthlyPostsLimit: 30,
    featuresCount: 6,
  },
  {
    id: "enterprise",
    name: { tr: "Kurumsal", en: "Enterprise", ru: "Корпоратив", ar: "المؤسسي" },
    monthlyPrice: 7500,
    yearlyPrice: 5250,
    currency: "TRY",
    currencySymbol: "₺",
    popular: false,
    socialAccountsLimit: null,
    monthlyPostsLimit: null,
    featuresCount: 7,
  },
] as const;

export function normalizeBillingCycle(raw?: unknown): BillingCycle {
  if (typeof raw === "string" && raw.trim().toLowerCase() === "yearly") {
    return "yearly";
  }
  return "monthly";
}

function toPackageView(pkg: AgencyPackageDefinition, billing: BillingCycle): AgencyPackageView {
  const effectiveMonthlyPrice = billing === "yearly" ? pkg.yearlyPrice : pkg.monthlyPrice;
  const annualTotal = effectiveMonthlyPrice * 12;
  const fullYearMonthlyCost = pkg.monthlyPrice * 12;
  const annualSavings = billing === "yearly" ? fullYearMonthlyCost - annualTotal : 0;
  const annualDiscountPct =
    pkg.monthlyPrice > 0
      ? Math.round(((pkg.monthlyPrice - pkg.yearlyPrice) / pkg.monthlyPrice) * 100)
      : 0;

  return {
    ...pkg,
    billing,
    effectiveMonthlyPrice,
    annualTotal,
    annualSavings,
    annualDiscountPct,
  };
}

export function listPackages(options?: {
  billing?: unknown;
  popularOnly?: boolean;
}): { billing: BillingCycle; packages: AgencyPackageView[] } {
  const billing = normalizeBillingCycle(options?.billing);
  const filtered = options?.popularOnly
    ? AGENCY_PACKAGES.filter((pkg) => pkg.popular)
    : AGENCY_PACKAGES;

  return {
    billing,
    packages: filtered.map((pkg) => toPackageView(pkg, billing)),
  };
}

export function getPackageById(id: string, billing?: unknown): AgencyPackageView | null {
  const normalizedId = id.trim().toLowerCase();
  const match = AGENCY_PACKAGES.find((pkg) => pkg.id === normalizedId);
  if (!match) {
    return null;
  }
  return toPackageView(match, normalizeBillingCycle(billing));
}

export function normalizePackageLocale(raw?: unknown): SupportedLocale {
  if (typeof raw === "string") {
    const normalized = raw.trim().toLowerCase();
    if ((SUPPORTED_PACKAGE_LOCALES as readonly string[]).includes(normalized)) {
      return normalized as SupportedLocale;
    }
  }
  return "tr";
}

function parsePackageIds(raw?: unknown): string[] {
  const items = Array.isArray(raw)
    ? raw.flatMap((entry) => (typeof entry === "string" ? entry.split(",") : []))
    : typeof raw === "string"
      ? raw.split(",")
      : [];
  return Array.from(new Set(items.map((item) => item.trim().toLowerCase()).filter(Boolean)));
}

export function comparePackages(options?: {
  billing?: unknown;
  locale?: unknown;
  ids?: unknown;
}): PackageComparisonResult {
  const billing = normalizeBillingCycle(options?.billing);
  const locale = normalizePackageLocale(options?.locale);
  const requestedIds = parsePackageIds(options?.ids);
  const selected =
    requestedIds.length > 0
      ? AGENCY_PACKAGES.filter((pkg) => requestedIds.includes(pkg.id))
      : AGENCY_PACKAGES;

  const rows: PackageComparisonRow[] = selected.map((pkg) => {
    const view = toPackageView(pkg, billing);
    return {
      id: view.id,
      localizedName: view.name[locale],
      popular: view.popular,
      effectiveMonthlyPrice: view.effectiveMonthlyPrice,
      annualTotal: view.annualTotal,
      annualSavings: view.annualSavings,
      annualDiscountPct: view.annualDiscountPct,
      socialAccountsLimit: view.socialAccountsLimit,
      monthlyPostsLimit: view.monthlyPostsLimit,
      featuresCount: view.featuresCount,
      pricePerPost:
        view.monthlyPostsLimit && view.monthlyPostsLimit > 0
          ? Number((view.effectiveMonthlyPrice / view.monthlyPostsLimit).toFixed(2))
          : null,
    };
  });

  const prices = rows.map((row) => row.effectiveMonthlyPrice);
  const savings = rows.map((row) => row.annualSavings);
  const recommended = rows.find((row) => row.popular) ?? null;

  return {
    billing,
    locale,
    totalCompared: rows.length,
    recommendedId: recommended ? recommended.id : null,
    lowestEffectiveMonthlyPrice: prices.length > 0 ? Math.min(...prices) : 0,
    highestEffectiveMonthlyPrice: prices.length > 0 ? Math.max(...prices) : 0,
    maxAnnualSavings: savings.length > 0 ? Math.max(...savings) : 0,
    packages: rows,
  };
}

function parsePositiveNumber(raw?: unknown): number | null {
  if (typeof raw === "number") {
    return Number.isFinite(raw) && raw > 0 ? raw : null;
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

export function recommendPackage(options?: {
  socialAccounts?: unknown;
  monthlyPosts?: unknown;
  maxMonthlyBudget?: unknown;
  billing?: unknown;
  locale?: unknown;
}): PackageRecommendationResult {
  const billing = normalizeBillingCycle(options?.billing);
  const locale = normalizePackageLocale(options?.locale);
  const socialAccounts = Math.ceil(parsePositiveNumber(options?.socialAccounts) ?? 1);
  const monthlyPosts = Math.ceil(parsePositiveNumber(options?.monthlyPosts) ?? 1);
  const maxMonthlyBudget = parsePositiveNumber(options?.maxMonthlyBudget);

  const comparison = comparePackages({ billing, locale });
  const sortedByPrice = [...comparison.packages].sort(
    (a, b) => a.effectiveMonthlyPrice - b.effectiveMonthlyPrice,
  );

  const fitting = sortedByPrice.find(
    (row) =>
      (row.socialAccountsLimit === null || row.socialAccountsLimit >= socialAccounts) &&
      (row.monthlyPostsLimit === null || row.monthlyPostsLimit >= monthlyPosts),
  );

  const criteria: PackageRecommendationCriteria = {
    socialAccounts,
    monthlyPosts,
    maxMonthlyBudget,
  };

  if (!fitting) {
    return {
      billing,
      locale,
      criteria,
      recommended: null,
      withinBudget: false,
      fallbackReason: "No package satisfies the requested limits.",
    };
  }

  const withinBudget =
    maxMonthlyBudget === null || fitting.effectiveMonthlyPrice <= maxMonthlyBudget;

  return {
    billing,
    locale,
    criteria,
    recommended: fitting,
    withinBudget,
    fallbackReason: withinBudget
      ? null
      : `Lowest matching tier (${fitting.id}) exceeds maxMonthlyBudget (${maxMonthlyBudget}).`,
  };
}

function parseNonNegativeNumber(raw?: unknown): number | null {
  if (typeof raw === "number") {
    return Number.isFinite(raw) && raw >= 0 ? raw : null;
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
  }
  return null;
}

export function calculatePackageQuote(options: {
  id: string;
  billing?: unknown;
  locale?: unknown;
  months?: unknown;
  taxRatePct?: unknown;
}): PackageQuoteResult | null {
  const billing = normalizeBillingCycle(options.billing);
  const locale = normalizePackageLocale(options.locale);
  const pkg = getPackageById(options.id, billing);
  if (!pkg) {
    return null;
  }

  const parsedMonths = parsePositiveNumber(options.months);
  const defaultMonths = billing === "yearly" ? 12 : 1;
  const months = Math.min(36, Math.max(1, Math.round(parsedMonths ?? defaultMonths)));

  const parsedTax = parseNonNegativeNumber(options.taxRatePct);
  const taxRatePct = Math.min(50, Math.max(0, parsedTax ?? 20));

  const unitMonthlyPrice = pkg.effectiveMonthlyPrice;
  const subtotal = Number((unitMonthlyPrice * months).toFixed(2));
  const taxAmount = Number(((subtotal * taxRatePct) / 100).toFixed(2));
  const total = Number((subtotal + taxAmount).toFixed(2));
  const monthlyBaselineSubtotal = pkg.monthlyPrice * months;
  const savingsVsMonthly = Number(Math.max(0, monthlyBaselineSubtotal - subtotal).toFixed(2));

  return {
    id: pkg.id,
    localizedName: pkg.name[locale],
    locale,
    billing,
    currency: pkg.currency,
    currencySymbol: pkg.currencySymbol,
    months,
    unitMonthlyPrice,
    subtotal,
    taxRatePct,
    taxAmount,
    total,
    savingsVsMonthly,
  };
}

function computeLimitDelta(
  fromLimit: number | null,
  toLimit: number | null,
): number | "unlimited" | null {
  if (toLimit === null) {
    return fromLimit === null ? 0 : "unlimited";
  }
  if (fromLimit === null) {
    return null;
  }
  return toLimit - fromLimit;
}

export function estimatePackageUpgrade(options: {
  fromId: string;
  toId: string;
  billing?: unknown;
  locale?: unknown;
  remainingMonths?: unknown;
}): PackageUpgradeEstimate | null {
  const billing = normalizeBillingCycle(options.billing);
  const locale = normalizePackageLocale(options.locale);
  const fromPkg = getPackageById(options.fromId, billing);
  const toPkg = getPackageById(options.toId, billing);
  if (!fromPkg || !toPkg) {
    return null;
  }

  const parsedRemaining = parsePositiveNumber(options.remainingMonths);
  const defaultRemaining = billing === "yearly" ? 12 : 1;
  const remainingMonths = Math.min(12, Math.max(1, Math.round(parsedRemaining ?? defaultRemaining)));

  const monthlyPriceDelta = Number((toPkg.effectiveMonthlyPrice - fromPkg.effectiveMonthlyPrice).toFixed(2));
  const annualPriceDelta = Number((monthlyPriceDelta * 12).toFixed(2));
  const proratedDelta = Number((monthlyPriceDelta * remainingMonths).toFixed(2));
  const direction: PackageChangeDirection =
    monthlyPriceDelta > 0 ? "upgrade" : monthlyPriceDelta < 0 ? "downgrade" : "same";

  return {
    fromId: fromPkg.id,
    fromLocalizedName: fromPkg.name[locale],
    toId: toPkg.id,
    toLocalizedName: toPkg.name[locale],
    locale,
    billing,
    currency: toPkg.currency,
    currencySymbol: toPkg.currencySymbol,
    direction,
    remainingMonths,
    monthlyPriceDelta,
    annualPriceDelta,
    proratedDelta,
    additionalSocialAccounts: computeLimitDelta(fromPkg.socialAccountsLimit, toPkg.socialAccountsLimit),
    additionalMonthlyPosts: computeLimitDelta(fromPkg.monthlyPostsLimit, toPkg.monthlyPostsLimit),
    additionalFeaturesCount: toPkg.featuresCount - fromPkg.featuresCount,
  };
}

function getBundleDiscountPct(quantity: number): number {
  if (quantity >= 10) return 20;
  if (quantity >= 5) return 15;
  if (quantity >= 2) return 10;
  return 0;
}

/** Estimate multi-brand/workspace package bundle pricing with volume discounts, VAT, and aggregated limits. */
export function estimatePackageBundle(options: {
  id: string;
  quantity?: unknown;
  billing?: unknown;
  locale?: unknown;
  months?: unknown;
  taxRatePct?: unknown;
}): PackageBundleEstimate | null {
  const billing = normalizeBillingCycle(options.billing);
  const locale = normalizePackageLocale(options.locale);
  const pkg = getPackageById(options.id, billing);
  if (!pkg) {
    return null;
  }

  const parsedQuantity = parsePositiveNumber(options.quantity);
  const quantity = Math.min(25, Math.max(1, Math.round(parsedQuantity ?? 1)));

  const parsedMonths = parsePositiveNumber(options.months);
  const defaultMonths = billing === "yearly" ? 12 : 1;
  const months = Math.min(36, Math.max(1, Math.round(parsedMonths ?? defaultMonths)));

  const parsedTax = parseNonNegativeNumber(options.taxRatePct);
  const taxRatePct = Math.min(50, Math.max(0, parsedTax ?? 20));

  const bundleDiscountPct = getBundleDiscountPct(quantity);
  const discountMultiplier = 1 - bundleDiscountPct / 100;
  const unitMonthlyPrice = pkg.effectiveMonthlyPrice;
  const discountedUnitMonthlyPrice = Number((unitMonthlyPrice * discountMultiplier).toFixed(2));
  const baseSubtotal = Number((unitMonthlyPrice * quantity * months).toFixed(2));
  const subtotal = Number((baseSubtotal * discountMultiplier).toFixed(2));
  const bundleDiscountAmount = Number((baseSubtotal - subtotal).toFixed(2));
  const taxAmount = Number(((subtotal * taxRatePct) / 100).toFixed(2));
  const total = Number((subtotal + taxAmount).toFixed(2));
  const monthlyBaselineSubtotal = pkg.monthlyPrice * quantity * months;
  const totalSavingsVsMonthly = Number(Math.max(0, monthlyBaselineSubtotal - subtotal).toFixed(2));

  return {
    id: pkg.id,
    localizedName: pkg.name[locale],
    locale,
    billing,
    currency: pkg.currency,
    currencySymbol: pkg.currencySymbol,
    quantity,
    months,
    bundleDiscountPct,
    unitMonthlyPrice,
    discountedUnitMonthlyPrice,
    baseSubtotal,
    bundleDiscountAmount,
    subtotal,
    taxRatePct,
    taxAmount,
    total,
    totalSavingsVsMonthly,
    totalSocialAccountsLimit:
      pkg.socialAccountsLimit === null ? null : pkg.socialAccountsLimit * quantity,
    totalMonthlyPostsLimit:
      pkg.monthlyPostsLimit === null ? null : pkg.monthlyPostsLimit * quantity,
  };
}

/** Estimate total monthly & multi-month campaign budget combining agency retainer (inc. VAT) and ad spend. */
export function estimateCampaignBudget(options: {
  id: string;
  monthlyAdSpend?: unknown;
  billing?: unknown;
  locale?: unknown;
  months?: unknown;
  taxRatePct?: unknown;
}): PackageCampaignBudgetEstimate | null {
  const billing = normalizeBillingCycle(options.billing);
  const locale = normalizePackageLocale(options.locale);
  const pkg = getPackageById(options.id, billing);
  if (!pkg) {
    return null;
  }

  const parsedMonths = parsePositiveNumber(options.months);
  const defaultMonths = billing === "yearly" ? 12 : 1;
  const months = Math.min(36, Math.max(1, Math.round(parsedMonths ?? defaultMonths)));

  const parsedTax = parseNonNegativeNumber(options.taxRatePct);
  const taxRatePct = Math.min(50, Math.max(0, parsedTax ?? 20));

  const parsedAdSpend = parseNonNegativeNumber(options.monthlyAdSpend);
  const monthlyAdSpend = Number(Math.min(1_000_000, Math.max(0, parsedAdSpend ?? 0)).toFixed(2));

  const monthlyRetainerExVat = pkg.effectiveMonthlyPrice;
  const retainerTaxAmount = Number(((monthlyRetainerExVat * taxRatePct) / 100).toFixed(2));
  const monthlyRetainerIncVat = Number((monthlyRetainerExVat + retainerTaxAmount).toFixed(2));
  const totalMonthlyOutlay = Number((monthlyRetainerIncVat + monthlyAdSpend).toFixed(2));
  const totalCampaignBudget = Number((totalMonthlyOutlay * months).toFixed(2));
  const adSpendSharePct =
    totalMonthlyOutlay > 0
      ? Number(((monthlyAdSpend / totalMonthlyOutlay) * 100).toFixed(2))
      : 0;
  const effectiveCostPerPostIncAds =
    pkg.monthlyPostsLimit && pkg.monthlyPostsLimit > 0
      ? Number((totalMonthlyOutlay / pkg.monthlyPostsLimit).toFixed(2))
      : null;

  return {
    id: pkg.id,
    localizedName: pkg.name[locale],
    locale,
    billing,
    currency: pkg.currency,
    currencySymbol: pkg.currencySymbol,
    months,
    taxRatePct,
    monthlyRetainerExVat,
    retainerTaxAmount,
    monthlyRetainerIncVat,
    monthlyAdSpend,
    totalMonthlyOutlay,
    totalCampaignBudget,
    adSpendSharePct,
    effectiveCostPerPostIncAds,
  };
}

/** Compare 12-month monthly billing vs. annual billing (including VAT) and compute effective free months. */
export function estimateAnnualPlanComparison(options: {
  id: string;
  locale?: unknown;
  taxRatePct?: unknown;
}): PackageAnnualComparison | null {
  const locale = normalizePackageLocale(options.locale);
  const monthlyPkg = getPackageById(options.id, "monthly");
  const yearlyPkg = getPackageById(options.id, "yearly");
  if (!monthlyPkg || !yearlyPkg) {
    return null;
  }

  const parsedTax = parseNonNegativeNumber(options.taxRatePct);
  const taxRatePct = Math.min(50, Math.max(0, parsedTax ?? 20));
  const taxMultiplier = 1 + taxRatePct / 100;

  const monthlyUnitPriceExVat = monthlyPkg.monthlyPrice;
  const yearlyUnitPriceExVat = yearlyPkg.yearlyPrice;
  const monthlyAnnualTotalIncVat = Number((monthlyUnitPriceExVat * 12 * taxMultiplier).toFixed(2));
  const yearlyAnnualTotalIncVat = Number((yearlyUnitPriceExVat * 12 * taxMultiplier).toFixed(2));
  const annualSavingsIncVat = Number(Math.max(0, monthlyAnnualTotalIncVat - yearlyAnnualTotalIncVat).toFixed(2));
  const monthlyIncVat = monthlyUnitPriceExVat * taxMultiplier;
  const effectiveFreeMonths =
    monthlyIncVat > 0 ? Number((annualSavingsIncVat / monthlyIncVat).toFixed(2)) : 0;
  const breakEvenMonth =
    monthlyUnitPriceExVat > 0
      ? Math.ceil((yearlyUnitPriceExVat * 12) / monthlyUnitPriceExVat)
      : 12;

  return {
    id: monthlyPkg.id,
    localizedName: monthlyPkg.name[locale],
    locale,
    currency: monthlyPkg.currency,
    currencySymbol: monthlyPkg.currencySymbol,
    taxRatePct,
    monthlyUnitPriceExVat,
    yearlyUnitPriceExVat,
    monthlyAnnualTotalIncVat,
    yearlyAnnualTotalIncVat,
    annualSavingsIncVat,
    annualDiscountPct: yearlyPkg.annualDiscountPct,
    effectiveFreeMonths,
    breakEvenMonth,
  };
}

/** Rank agency packages by cost per monthly post and cost per social account. */
export function evaluatePackagePostEfficiency(options?: {
  billing?: unknown;
  locale?: unknown;
}): PackagePostEfficiencyResult {
  const billing = normalizeBillingCycle(options?.billing);
  const locale = normalizePackageLocale(options?.locale);
  const { packages } = listPackages({ billing });

  const rows: PackagePostEfficiencyRow[] = packages.map((pkg) => ({
    id: pkg.id,
    localizedName: pkg.name[locale],
    effectiveMonthlyPrice: pkg.effectiveMonthlyPrice,
    monthlyPostsLimit: pkg.monthlyPostsLimit,
    socialAccountsLimit: pkg.socialAccountsLimit,
    costPerMonthlyPost:
      pkg.monthlyPostsLimit && pkg.monthlyPostsLimit > 0
        ? Number((pkg.effectiveMonthlyPrice / pkg.monthlyPostsLimit).toFixed(2))
        : null,
    costPerSocialAccount:
      pkg.socialAccountsLimit && pkg.socialAccountsLimit > 0
        ? Number((pkg.effectiveMonthlyPrice / pkg.socialAccountsLimit).toFixed(2))
        : null,
  }));

  const cappedRows = rows.filter((row) => row.costPerMonthlyPost !== null);
  const bestCostPerPost = cappedRows.sort(
    (a, b) => (a.costPerMonthlyPost ?? Infinity) - (b.costPerMonthlyPost ?? Infinity),
  )[0];

  return {
    billing,
    locale,
    currency: "TRY",
    currencySymbol: "₺",
    bestCostPerPostId: bestCostPerPost ? bestCostPerPost.id : null,
    packages: rows,
  };
}

/** Evaluate account and monthly post capacity utilization across CySocial agency tiers. */
export function evaluatePackageAccountCapacity(options?: {
  accountsNeeded?: unknown;
  monthlyPostsNeeded?: unknown;
  billing?: unknown;
  locale?: unknown;
}): PackageCapacityEvaluation {
  const billing = normalizeBillingCycle(options?.billing);
  const locale = normalizePackageLocale(options?.locale);
  const rawAccounts = Number(options?.accountsNeeded ?? 1);
  const rawPosts = Number(options?.monthlyPostsNeeded ?? 8);
  const accountsNeeded = Number.isFinite(rawAccounts) && rawAccounts > 0 ? Math.floor(rawAccounts) : 1;
  const monthlyPostsNeeded =
    Number.isFinite(rawPosts) && rawPosts > 0 ? Math.floor(rawPosts) : 1;

  const { packages } = listPackages({ billing });
  const rows: PackageCapacityFitRow[] = packages.map((pkg) => {
    const fitsAccounts =
      pkg.socialAccountsLimit === null || accountsNeeded <= pkg.socialAccountsLimit;
    const fitsPosts =
      pkg.monthlyPostsLimit === null || monthlyPostsNeeded <= pkg.monthlyPostsLimit;
    return {
      id: pkg.id,
      localizedName: pkg.name[locale],
      effectiveMonthlyPrice: pkg.effectiveMonthlyPrice,
      fitsAccounts,
      fitsPosts,
      fitsAllRequirements: fitsAccounts && fitsPosts,
      accountUtilizationPct:
        pkg.socialAccountsLimit && pkg.socialAccountsLimit > 0
          ? Number(((accountsNeeded / pkg.socialAccountsLimit) * 100).toFixed(1))
          : null,
      postUtilizationPct:
        pkg.monthlyPostsLimit && pkg.monthlyPostsLimit > 0
          ? Number(((monthlyPostsNeeded / pkg.monthlyPostsLimit) * 100).toFixed(1))
          : null,
    };
  });

  const bestFit =
    rows.find((row) => row.fitsAllRequirements) ??
    rows[rows.length - 1];
  const fitsAnyCappedTier = rows.some(
    (row) => row.id !== "enterprise" && row.fitsAllRequirements,
  );

  return {
    billing,
    locale,
    accountsNeeded,
    monthlyPostsNeeded,
    recommendedPackageId: bestFit.id,
    fitsAnyCappedTier,
    packages: rows,
  };
}

/** Project social-account and monthly-post overages for a chosen package and recommend an action. */
export function estimatePackageMonthlyOverage(options?: {
  id?: unknown;
  accountsNeeded?: unknown;
  monthlyPostsNeeded?: unknown;
  billing?: unknown;
  locale?: unknown;
}): PackageOverageProjection | null {
  const normalizedId = typeof options?.id === "string" ? options.id.trim().toLowerCase() : "starter";
  const pkg = getPackageById(normalizedId, options?.billing);
  if (!pkg) return null;

  const billing = pkg.billing;
  const locale = normalizePackageLocale(options?.locale);
  const rawAccounts = Number(options?.accountsNeeded ?? 1);
  const rawPosts = Number(options?.monthlyPostsNeeded ?? 8);
  const accountsNeeded = Number.isFinite(rawAccounts) && rawAccounts > 0 ? Math.floor(rawAccounts) : 1;
  const monthlyPostsNeeded =
    Number.isFinite(rawPosts) && rawPosts > 0 ? Math.floor(rawPosts) : 1;

  const accountOverage =
    pkg.socialAccountsLimit !== null ? Math.max(0, accountsNeeded - pkg.socialAccountsLimit) : 0;
  const postOverage =
    pkg.monthlyPostsLimit !== null ? Math.max(0, monthlyPostsNeeded - pkg.monthlyPostsLimit) : 0;
  const exceedsTierLimits = accountOverage > 0 || postOverage > 0;

  const capacity = evaluatePackageAccountCapacity({
    accountsNeeded,
    monthlyPostsNeeded,
    billing,
    locale,
  });

  const recommendedAction: PackageOverageProjection["recommendedAction"] =
    pkg.id === "enterprise"
      ? "unlimited-fit"
      : exceedsTierLimits
        ? "upgrade"
        : "stay";

  return {
    id: pkg.id,
    localizedName: pkg.name[locale],
    billing,
    locale,
    accountsNeeded,
    monthlyPostsNeeded,
    accountOverage,
    postOverage,
    exceedsTierLimits,
    recommendedTierId: exceedsTierLimits ? capacity.recommendedPackageId : pkg.id,
    recommendedAction,
  };
}
