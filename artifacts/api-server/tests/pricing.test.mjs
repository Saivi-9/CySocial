import test from "node:test";
import assert from "node:assert/strict";
import {
  calculatePackageQuote,
  comparePackages,
  estimateAnnualPlanComparison,
  estimateCampaignBudget,
  estimatePackageBundle,
  estimatePackageMonthlyOverage,
  estimatePackageUpgrade,
  evaluatePackageAccountCapacity,
  evaluatePackagePostEfficiency,
  getPackageById,
  listPackages,
  normalizeBillingCycle,
  normalizePackageLocale,
  recommendPackage,
} from "../src/lib/pricing.ts";

test("normalizeBillingCycle defaults safely to monthly unless yearly is specified", () => {
  assert.equal(normalizeBillingCycle(undefined), "monthly");
  assert.equal(normalizeBillingCycle("monthly"), "monthly");
  assert.equal(normalizeBillingCycle("  YEARLY "), "yearly");
  assert.equal(normalizeBillingCycle("weekly"), "monthly");
});

test("listPackages returns monthly and yearly pricing with accurate annual savings", () => {
  const monthly = listPackages();
  assert.equal(monthly.billing, "monthly");
  assert.equal(monthly.packages.length, 3);
  assert.equal(monthly.packages[0].effectiveMonthlyPrice, 1500);
  assert.equal(monthly.packages[0].annualSavings, 0);

  const yearly = listPackages({ billing: "yearly" });
  assert.equal(yearly.billing, "yearly");
  assert.equal(yearly.packages[1].id, "growth");
  assert.equal(yearly.packages[1].effectiveMonthlyPrice, 2450);
  assert.equal(yearly.packages[1].annualDiscountPct, 30);
  assert.equal(yearly.packages[1].annualSavings, (3500 - 2450) * 12);
});

test("listPackages supports popularOnly filter", () => {
  const popular = listPackages({ popularOnly: true });
  assert.equal(popular.packages.length, 1);
  assert.equal(popular.packages[0].id, "growth");
});

test("getPackageById resolves case-insensitively and returns null for unknown tiers", () => {
  const enterprise = getPackageById("  ENTERPRISE ", "yearly");
  assert.ok(enterprise);
  assert.equal(enterprise.id, "enterprise");
  assert.equal(enterprise.effectiveMonthlyPrice, 5250);
  assert.equal(enterprise.socialAccountsLimit, null);

  assert.equal(getPackageById("unknown-tier"), null);
});

test("normalizePackageLocale resolves supported locales and defaults safely to tr", () => {
  assert.equal(normalizePackageLocale(undefined), "tr");
  assert.equal(normalizePackageLocale(" EN "), "en");
  assert.equal(normalizePackageLocale("ar"), "ar");
  assert.equal(normalizePackageLocale("fr"), "tr");
});

test("comparePackages computes localized comparison rows, pricePerPost, and aggregate bounds", () => {
  const allYearlyEn = comparePackages({ billing: "yearly", locale: "EN" });
  assert.equal(allYearlyEn.billing, "yearly");
  assert.equal(allYearlyEn.locale, "en");
  assert.equal(allYearlyEn.totalCompared, 3);
  assert.equal(allYearlyEn.recommendedId, "growth");
  assert.equal(allYearlyEn.lowestEffectiveMonthlyPrice, 1050);
  assert.equal(allYearlyEn.highestEffectiveMonthlyPrice, 5250);
  assert.equal(allYearlyEn.maxAnnualSavings, (7500 - 5250) * 12);
  assert.equal(allYearlyEn.packages[0].localizedName, "Starter");
  assert.equal(allYearlyEn.packages[0].pricePerPost, 87.5);
  assert.equal(allYearlyEn.packages[1].pricePerPost, 81.67);
  assert.equal(allYearlyEn.packages[2].pricePerPost, null);

  const subsetAr = comparePackages({ ids: " starter , ENTERPRISE , unknown ", locale: "ar" });
  assert.equal(subsetAr.totalCompared, 2);
  assert.equal(subsetAr.recommendedId, null);
  assert.deepEqual(
    subsetAr.packages.map((row) => row.localizedName),
    ["البداية", "المؤسسي"],
  );
  assert.equal(subsetAr.maxAnnualSavings, 0);
});

test("recommendPackage selects the lowest matching tier and evaluates budget constraints", () => {
  const starterRec = recommendPackage({ socialAccounts: "2", monthlyPosts: "10", locale: "en" });
  assert.equal(starterRec.recommended?.id, "starter");
  assert.equal(starterRec.recommended?.localizedName, "Starter");
  assert.equal(starterRec.withinBudget, true);
  assert.equal(starterRec.fallbackReason, null);

  const growthRec = recommendPackage({
    socialAccounts: 3,
    monthlyPosts: 25,
    billing: "yearly",
    maxMonthlyBudget: 2500,
    locale: "tr",
  });
  assert.equal(growthRec.recommended?.id, "growth");
  assert.equal(growthRec.recommended?.effectiveMonthlyPrice, 2450);
  assert.equal(growthRec.withinBudget, true);

  const overBudgetEnterprise = recommendPackage({
    socialAccounts: 6,
    monthlyPosts: 40,
    maxMonthlyBudget: 4000,
    locale: "ru",
  });
  assert.equal(overBudgetEnterprise.recommended?.id, "enterprise");
  assert.equal(overBudgetEnterprise.recommended?.localizedName, "Корпоратив");
  assert.equal(overBudgetEnterprise.withinBudget, false);
  assert.match(overBudgetEnterprise.fallbackReason ?? "", /exceeds maxMonthlyBudget/);
});

test("calculatePackageQuote computes localized multi-month VAT totals, savings, and bounds", () => {
  const yearlyGrowth = calculatePackageQuote({
    id: "  GROWTH ",
    billing: "yearly",
    locale: "en",
  });
  assert.ok(yearlyGrowth);
  assert.equal(yearlyGrowth.id, "growth");
  assert.equal(yearlyGrowth.localizedName, "Growth");
  assert.equal(yearlyGrowth.months, 12);
  assert.equal(yearlyGrowth.unitMonthlyPrice, 2450);
  assert.equal(yearlyGrowth.subtotal, 29400);
  assert.equal(yearlyGrowth.taxRatePct, 20);
  assert.equal(yearlyGrowth.taxAmount, 5880);
  assert.equal(yearlyGrowth.total, 35280);
  assert.equal(yearlyGrowth.savingsVsMonthly, (3500 - 2450) * 12);

  const customMonthly = calculatePackageQuote({
    id: "starter",
    billing: "monthly",
    locale: "tr",
    months: "3",
    taxRatePct: "0",
  });
  assert.ok(customMonthly);
  assert.equal(customMonthly.months, 3);
  assert.equal(customMonthly.subtotal, 4500);
  assert.equal(customMonthly.taxAmount, 0);
  assert.equal(customMonthly.total, 4500);
  assert.equal(customMonthly.savingsVsMonthly, 0);

  const clamped = calculatePackageQuote({
    id: "enterprise",
    months: 100,
    taxRatePct: 90,
  });
  assert.ok(clamped);
  assert.equal(clamped.months, 36);
  assert.equal(clamped.taxRatePct, 50);

  assert.equal(calculatePackageQuote({ id: "missing" }), null);
});

test("estimatePackageUpgrade calculates upgrade/downgrade deltas, prorated cost, and capacity changes", () => {
  const upgrade = estimatePackageUpgrade({
    fromId: " starter ",
    toId: "GROWTH",
    billing: "yearly",
    locale: "en",
    remainingMonths: "6",
  });
  assert.ok(upgrade);
  assert.equal(upgrade.direction, "upgrade");
  assert.equal(upgrade.fromLocalizedName, "Starter");
  assert.equal(upgrade.toLocalizedName, "Growth");
  assert.equal(upgrade.remainingMonths, 6);
  assert.equal(upgrade.monthlyPriceDelta, 1400);
  assert.equal(upgrade.annualPriceDelta, 16800);
  assert.equal(upgrade.proratedDelta, 8400);
  assert.equal(upgrade.additionalSocialAccounts, 2);
  assert.equal(upgrade.additionalMonthlyPosts, 18);
  assert.equal(upgrade.additionalFeaturesCount, 2);

  const toEnterprise = estimatePackageUpgrade({
    fromId: "growth",
    toId: "enterprise",
    billing: "monthly",
    locale: "tr",
  });
  assert.ok(toEnterprise);
  assert.equal(toEnterprise.direction, "upgrade");
  assert.equal(toEnterprise.remainingMonths, 1);
  assert.equal(toEnterprise.monthlyPriceDelta, 4000);
  assert.equal(toEnterprise.additionalSocialAccounts, "unlimited");
  assert.equal(toEnterprise.additionalMonthlyPosts, "unlimited");

  const downgrade = estimatePackageUpgrade({
    fromId: "enterprise",
    toId: "starter",
    billing: "monthly",
    remainingMonths: 20,
  });
  assert.ok(downgrade);
  assert.equal(downgrade.direction, "downgrade");
  assert.equal(downgrade.remainingMonths, 12);
  assert.equal(downgrade.monthlyPriceDelta, -6000);
  assert.equal(downgrade.additionalSocialAccounts, null);
  assert.equal(downgrade.additionalMonthlyPosts, null);
  assert.equal(downgrade.additionalFeaturesCount, -3);

  const same = estimatePackageUpgrade({ fromId: "enterprise", toId: "enterprise" });
  assert.ok(same);
  assert.equal(same.direction, "same");
  assert.equal(same.monthlyPriceDelta, 0);
  assert.equal(same.additionalSocialAccounts, 0);

  assert.equal(estimatePackageUpgrade({ fromId: "starter", toId: "missing" }), null);
});

test("estimatePackageBundle computes tiered volume discounts, VAT, savings, and aggregated limits", () => {
  const singleSeat = estimatePackageBundle({
    id: "starter",
    quantity: 1,
    billing: "monthly",
    locale: "tr",
  });
  assert.ok(singleSeat);
  assert.equal(singleSeat.quantity, 1);
  assert.equal(singleSeat.bundleDiscountPct, 0);
  assert.equal(singleSeat.discountedUnitMonthlyPrice, 1500);
  assert.equal(singleSeat.subtotal, 1500);
  assert.equal(singleSeat.taxAmount, 300);
  assert.equal(singleSeat.total, 1800);
  assert.equal(singleSeat.totalSocialAccountsLimit, 2);
  assert.equal(singleSeat.totalMonthlyPostsLimit, 12);

  const threeSeatGrowth = estimatePackageBundle({
    id: "  GROWTH ",
    quantity: "3",
    billing: "yearly",
    locale: "en",
  });
  assert.ok(threeSeatGrowth);
  assert.equal(threeSeatGrowth.localizedName, "Growth");
  assert.equal(threeSeatGrowth.months, 12);
  assert.equal(threeSeatGrowth.bundleDiscountPct, 10);
  assert.equal(threeSeatGrowth.discountedUnitMonthlyPrice, 2205);
  assert.equal(threeSeatGrowth.baseSubtotal, 2450 * 3 * 12);
  assert.equal(threeSeatGrowth.bundleDiscountAmount, 8820);
  assert.equal(threeSeatGrowth.subtotal, 79380);
  assert.equal(threeSeatGrowth.taxAmount, 15876);
  assert.equal(threeSeatGrowth.total, 95256);
  assert.equal(threeSeatGrowth.totalSavingsVsMonthly, 3500 * 3 * 12 - 79380);
  assert.equal(threeSeatGrowth.totalSocialAccountsLimit, 12);
  assert.equal(threeSeatGrowth.totalMonthlyPostsLimit, 90);

  const sixSeatStarter = estimatePackageBundle({
    id: "starter",
    quantity: 6,
    months: 2,
    taxRatePct: 0,
  });
  assert.ok(sixSeatStarter);
  assert.equal(sixSeatStarter.bundleDiscountPct, 15);
  assert.equal(sixSeatStarter.subtotal, 15300);
  assert.equal(sixSeatStarter.total, 15300);

  const clampedEnterprise = estimatePackageBundle({
    id: "enterprise",
    quantity: 50,
    months: 100,
    taxRatePct: 80,
    locale: "ar",
  });
  assert.ok(clampedEnterprise);
  assert.equal(clampedEnterprise.quantity, 25);
  assert.equal(clampedEnterprise.months, 36);
  assert.equal(clampedEnterprise.taxRatePct, 50);
  assert.equal(clampedEnterprise.bundleDiscountPct, 20);
  assert.equal(clampedEnterprise.totalSocialAccountsLimit, null);
  assert.equal(clampedEnterprise.totalMonthlyPostsLimit, null);

  assert.equal(estimatePackageBundle({ id: "missing" }), null);
});

test("estimateCampaignBudget combines retainer with VAT and monthly ad spend", () => {
  const growth = estimateCampaignBudget({
    id: "growth",
    monthlyAdSpend: 4200,
    billing: "monthly",
    locale: "en",
    months: 3,
    taxRatePct: 20,
  });
  assert.ok(growth);
  assert.equal(growth.localizedName, "Growth");
  assert.equal(growth.monthlyRetainerExVat, 3500);
  assert.equal(growth.retainerTaxAmount, 700);
  assert.equal(growth.monthlyRetainerIncVat, 4200);
  assert.equal(growth.monthlyAdSpend, 4200);
  assert.equal(growth.totalMonthlyOutlay, 8400);
  assert.equal(growth.totalCampaignBudget, 25200);
  assert.equal(growth.adSpendSharePct, 50);
  assert.equal(growth.effectiveCostPerPostIncAds, 280);

  const enterprise = estimateCampaignBudget({
    id: "  ENTERPRISE ",
    monthlyAdSpend: "15000",
    billing: "yearly",
    taxRatePct: 0,
  });
  assert.ok(enterprise);
  assert.equal(enterprise.months, 12);
  assert.equal(enterprise.monthlyRetainerIncVat, 5250);
  assert.equal(enterprise.totalMonthlyOutlay, 20250);
  assert.equal(enterprise.totalCampaignBudget, 243000);
  assert.equal(enterprise.effectiveCostPerPostIncAds, null);

  assert.equal(estimateCampaignBudget({ id: "unknown" }), null);
});

test("estimateAnnualPlanComparison compares 12-month monthly vs yearly billing with VAT", () => {
  const growth = estimateAnnualPlanComparison({
    id: "growth",
    locale: "en",
    taxRatePct: 20,
  });
  assert.ok(growth);
  assert.equal(growth.localizedName, "Growth");
  assert.equal(growth.monthlyUnitPriceExVat, 3500);
  assert.equal(growth.yearlyUnitPriceExVat, 2450);
  assert.equal(growth.monthlyAnnualTotalIncVat, 50400);
  assert.equal(growth.yearlyAnnualTotalIncVat, 35280);
  assert.equal(growth.annualSavingsIncVat, 15120);
  assert.equal(growth.annualDiscountPct, 30);
  assert.equal(growth.effectiveFreeMonths, 3.6);
  assert.equal(growth.breakEvenMonth, 9);

  const starterNoTax = estimateAnnualPlanComparison({
    id: "  STARTER ",
    locale: "tr",
    taxRatePct: 0,
  });
  assert.ok(starterNoTax);
  assert.equal(starterNoTax.localizedName, "Başlangıç");
  assert.equal(starterNoTax.annualSavingsIncVat, 5400);
  assert.equal(starterNoTax.effectiveFreeMonths, 3.6);

  assert.equal(estimateAnnualPlanComparison({ id: "missing" }), null);
});

test("evaluatePackagePostEfficiency computes cost per monthly post and account efficiency", () => {
  const yearlyEn = evaluatePackagePostEfficiency({ billing: "yearly", locale: "en" });
  assert.equal(yearlyEn.billing, "yearly");
  assert.equal(yearlyEn.locale, "en");
  assert.equal(yearlyEn.bestCostPerPostId, "growth");
  assert.equal(yearlyEn.packages.length, 3);

  const starter = yearlyEn.packages.find((row) => row.id === "starter");
  const growth = yearlyEn.packages.find((row) => row.id === "growth");
  const enterprise = yearlyEn.packages.find((row) => row.id === "enterprise");
  assert.equal(starter?.costPerMonthlyPost, 87.5);
  assert.equal(starter?.costPerSocialAccount, 525);
  assert.equal(growth?.costPerMonthlyPost, 81.67);
  assert.equal(growth?.costPerSocialAccount, 612.5);
  assert.equal(enterprise?.costPerMonthlyPost, null);
  assert.equal(enterprise?.costPerSocialAccount, null);
});

test("evaluatePackageAccountCapacity evaluates social account and monthly post fit across tiers", () => {
  const starterFit = evaluatePackageAccountCapacity({
    accountsNeeded: 2,
    monthlyPostsNeeded: 10,
    billing: "monthly",
    locale: "en",
  });
  assert.equal(starterFit.recommendedPackageId, "starter");
  assert.equal(starterFit.fitsAnyCappedTier, true);

  const growthFit = evaluatePackageAccountCapacity({
    accountsNeeded: 4,
    monthlyPostsNeeded: 24,
    billing: "yearly",
    locale: "en",
  });
  assert.equal(growthFit.recommendedPackageId, "growth");
  assert.equal(growthFit.fitsAnyCappedTier, true);

  const enterpriseFallback = evaluatePackageAccountCapacity({
    accountsNeeded: 12,
    monthlyPostsNeeded: 80,
    billing: "monthly",
    locale: "en",
  });
  assert.equal(enterpriseFallback.recommendedPackageId, "enterprise");
  assert.equal(enterpriseFallback.fitsAnyCappedTier, false);
});

test("estimatePackageMonthlyOverage projects account/post overflow and upgrade path", () => {
  const withinStarter = estimatePackageMonthlyOverage({
    id: "starter",
    accountsNeeded: 2,
    monthlyPostsNeeded: 10,
    billing: "monthly",
    locale: "en",
  });
  assert.ok(withinStarter);
  assert.equal(withinStarter.exceedsTierLimits, false);
  assert.equal(withinStarter.accountOverage, 0);
  assert.equal(withinStarter.postOverage, 0);
  assert.equal(withinStarter.recommendedAction, "stay");

  const starterOverflow = estimatePackageMonthlyOverage({
    id: "starter",
    accountsNeeded: 3,
    monthlyPostsNeeded: 20,
    billing: "yearly",
    locale: "en",
  });
  assert.ok(starterOverflow);
  assert.equal(starterOverflow.exceedsTierLimits, true);
  assert.equal(starterOverflow.accountOverage, 1);
  assert.equal(starterOverflow.postOverage, 8);
  assert.equal(starterOverflow.recommendedAction, "upgrade");
  assert.equal(starterOverflow.recommendedTierId, "growth");

  assert.equal(estimatePackageMonthlyOverage({ id: "unknown" }), null);
});
