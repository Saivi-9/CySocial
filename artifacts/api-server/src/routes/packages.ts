import { Router, type IRouter } from "express";
import { comparePackages, getPackageById, listPackages, recommendPackage } from "../lib/pricing";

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
