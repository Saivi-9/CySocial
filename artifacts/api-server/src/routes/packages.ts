import { Router, type IRouter } from "express";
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
  recommendPackage,
} from "../lib/pricing";

const router: IRouter = Router();

router.get("/packages", (req, res) => {
  const popularParam =
    typeof req.query.popular === "string" ? req.query.popular.trim().toLowerCase() : "";
  const popularOnly = popularParam === "true";
  const result = listPackages({
    billing: req.query.billing,
    popularOnly,
  });

  res.json({
    agency: "CySocial",
    currency: "TRY",
    billing: result.billing,
    totalPackages: result.packages.length,
    packages: result.packages,
  });
});

router.get("/packages/compare", (req, res) => {
  const comparison = comparePackages({
    billing: req.query.billing,
    locale: req.query.locale,
    ids: req.query.ids,
  });

  res.json({
    agency: "CySocial",
    currency: "TRY",
    ...comparison,
  });
});

router.get("/packages/recommend", (req, res) => {
  const recommendation = recommendPackage({
    socialAccounts: req.query.socialAccounts,
    monthlyPosts: req.query.monthlyPosts,
    maxMonthlyBudget: req.query.maxMonthlyBudget,
    billing: req.query.billing,
    locale: req.query.locale,
  });

  res.json({
    agency: "CySocial",
    currency: "TRY",
    ...recommendation,
  });
});

router.get("/packages/upgrade", (req, res) => {
  const fromId = typeof req.query.from === "string" ? req.query.from.trim().toLowerCase() : "";
  const toId = typeof req.query.to === "string" ? req.query.to.trim().toLowerCase() : "";
  const estimate = estimatePackageUpgrade({
    fromId,
    toId,
    billing: req.query.billing,
    locale: req.query.locale,
    remainingMonths: req.query.remainingMonths,
  });
  if (!estimate) {
    res.status(404).json({ error: "Source or target package not found", from: fromId, to: toId });
    return;
  }

  res.json({
    agency: "CySocial",
    estimate,
  });
});

router.get("/packages/bundle", (req, res) => {
  const normalizedId = typeof req.query.id === "string" ? req.query.id.trim().toLowerCase() : "";
  const bundle = estimatePackageBundle({
    id: normalizedId,
    quantity: req.query.quantity,
    billing: req.query.billing,
    locale: req.query.locale,
    months: req.query.months,
    taxRatePct: req.query.taxRatePct,
  });
  if (!bundle) {
    res.status(404).json({ error: "Package not found", id: normalizedId });
    return;
  }

  res.json({
    agency: "CySocial",
    bundle,
  });
});

router.get("/packages/campaign-budget", (req, res) => {
  const normalizedId = typeof req.query.id === "string" ? req.query.id.trim().toLowerCase() : "";
  const campaignBudget = estimateCampaignBudget({
    id: normalizedId,
    monthlyAdSpend: req.query.monthlyAdSpend,
    billing: req.query.billing,
    locale: req.query.locale,
    months: req.query.months,
    taxRatePct: req.query.taxRatePct,
  });
  if (!campaignBudget) {
    res.status(404).json({ error: "Package not found", id: normalizedId });
    return;
  }

  res.json({
    agency: "CySocial",
    campaignBudget,
  });
});

router.get("/packages/annual-comparison", (req, res) => {
  const normalizedId = typeof req.query.id === "string" ? req.query.id.trim().toLowerCase() : "";
  const comparison = estimateAnnualPlanComparison({
    id: normalizedId,
    locale: req.query.locale,
    taxRatePct: req.query.taxRatePct,
  });
  if (!comparison) {
    res.status(404).json({ error: "Package not found", id: normalizedId });
    return;
  }

  res.json({
    agency: "CySocial",
    comparison,
  });
});

router.get("/packages/post-efficiency", (req, res) => {
  const efficiency = evaluatePackagePostEfficiency({
    billing: req.query.billing,
    locale: req.query.locale,
  });

  res.json({
    agency: "CySocial",
    ...efficiency,
  });
});

router.get("/packages/account-capacity", (req, res) => {
  const capacity = evaluatePackageAccountCapacity({
    accountsNeeded: req.query.accountsNeeded,
    monthlyPostsNeeded: req.query.monthlyPostsNeeded,
    billing: req.query.billing,
    locale: req.query.locale,
  });

  res.json({
    agency: "CySocial",
    ...capacity,
  });
});

router.get("/packages/overage-projection", (req, res) => {
  const projection = estimatePackageMonthlyOverage({
    id: req.query.id,
    accountsNeeded: req.query.accountsNeeded,
    monthlyPostsNeeded: req.query.monthlyPostsNeeded,
    billing: req.query.billing,
    locale: req.query.locale,
  });
  if (!projection) {
    res.status(404).json({ error: "Package not found", id: String(req.query.id ?? "") });
    return;
  }

  res.json({
    agency: "CySocial",
    ...projection,
  });
});

router.get("/packages/:id/quote", (req, res) => {
  const normalizedId = req.params.id.trim().toLowerCase();
  const quote = calculatePackageQuote({
    id: normalizedId,
    billing: req.query.billing,
    locale: req.query.locale,
    months: req.query.months,
    taxRatePct: req.query.taxRatePct,
  });
  if (!quote) {
    res.status(404).json({ error: "Package not found", id: normalizedId });
    return;
  }

  res.json({
    agency: "CySocial",
    quote,
  });
});

router.get("/packages/:id", (req, res) => {
  const normalizedId = req.params.id.trim().toLowerCase();
  const pkg = getPackageById(normalizedId, req.query.billing);
  if (!pkg) {
    res.status(404).json({ error: "Package not found", id: normalizedId });
    return;
  }

  res.json({
    agency: "CySocial",
    package: pkg,
  });
});

export default router;
