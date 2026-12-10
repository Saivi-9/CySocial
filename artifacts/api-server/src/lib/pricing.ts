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
