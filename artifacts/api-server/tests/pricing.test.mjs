import test from "node:test";
import assert from "node:assert/strict";
import {
  comparePackages,
  getPackageById,
  listPackages,
  normalizeBillingCycle,
  normalizePackageLocale,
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
