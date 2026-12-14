import { Router, type IRouter } from "express";
import { HealthCheckResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/healthz", (_req, res) => {
  const data = HealthCheckResponse.parse({ status: "ok" });
  res.json(data);
});

const AGENCY_NAME = "CySocial";
const SUPPORTED_LOCALES = ["tr", "en", "ru", "ar"] as const;
const LOCALE_METADATA = [
  { code: "tr", name: "Turkish", nativeName: "Türkçe", dir: "ltr", isDefault: true },
  { code: "en", name: "English", nativeName: "English", dir: "ltr", isDefault: false },
  { code: "ru", name: "Russian", nativeName: "Русский", dir: "ltr", isDefault: false },
  { code: "ar", name: "Arabic", nativeName: "العربية", dir: "rtl", isDefault: false },
] as const;

router.get("/meta", (_req, res) => {
  res.json({
    service: `${AGENCY_NAME} Agency API`,
    status: "ok",
    supportedLocales: SUPPORTED_LOCALES,
  });
});

router.get("/locales", (_req, res) => {
  res.json({
    agency: AGENCY_NAME,
    totalLocales: LOCALE_METADATA.length,
    rtlLocales: LOCALE_METADATA.filter((l) => l.dir === "rtl").map((l) => l.code),
    locales: LOCALE_METADATA,
  });
});

router.get("/locales/:code", (req, res) => {
  const normalizedCode = req.params.code.trim().toLowerCase();
  const locale = LOCALE_METADATA.find((l) => l.code === normalizedCode);
  if (!locale) {
    res.status(404).json({ error: "Locale not supported", code: normalizedCode });
    return;
  }
  res.json({
    agency: AGENCY_NAME,
    locale,
  });
});

const AGENCY_SERVICES = [
  {
    slug: "social-media-management",
    category: "Social Growth",
    bilingualSupport: true,
    deliverables: ["Editorial Calendar", "Community Management", "Monthly KPI Reporting"],
  },
  {
    slug: "content-production",
    category: "Creative Studio",
    bilingualSupport: true,
    deliverables: ["4K Commercial Reels", "Product Photography", "Motion Graphics"],
  },
  {
    slug: "paid-growth-campaigns",
    category: "Performance Ads",
    bilingualSupport: true,
    deliverables: ["Meta & TikTok Ads", "Conversion Tracking", "ROAS Optimization"],
  },
  {
    slug: "brand-strategy",
    category: "Identity & Positioning",
    bilingualSupport: true,
    deliverables: ["Visual Identity Systems", "Multilingual Brand Voice", "Market Launch Playbook"],
  },
] as const;

router.get("/services", (req, res) => {
  const rawCategory = typeof req.query.category === "string" ? req.query.category.trim().toLowerCase() : "";
  const rawQuery = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";
  const rawDeliverable = typeof req.query.deliverable === "string" ? req.query.deliverable.trim().toLowerCase() : "";
  const rawBilingual = typeof req.query.bilingual === "string" ? req.query.bilingual.trim().toLowerCase() : "";
  const parsedMinDeliverables = typeof req.query.minDeliverables === "string" ? Number.parseInt(req.query.minDeliverables, 10) : 0;
  const minDeliverables = Number.isFinite(parsedMinDeliverables) && parsedMinDeliverables > 0 ? parsedMinDeliverables : 0;
  const filtered = AGENCY_SERVICES.filter((s) => {
    const matchesCategory = !rawCategory || s.category.toLowerCase() === rawCategory;
    const matchesBilingual =
      !rawBilingual ||
      (rawBilingual === "true" && s.bilingualSupport) ||
      (rawBilingual === "false" && !s.bilingualSupport);
    const matchesMinDeliverables = s.deliverables.length >= minDeliverables;
    const matchesDeliverable =
      !rawDeliverable || s.deliverables.some((d) => d.toLowerCase().includes(rawDeliverable));
    const matchesQuery =
      !rawQuery ||
      s.slug.toLowerCase().includes(rawQuery) ||
      s.category.toLowerCase().includes(rawQuery) ||
      s.deliverables.some((d) => d.toLowerCase().includes(rawQuery));
    return matchesCategory && matchesBilingual && matchesMinDeliverables && matchesDeliverable && matchesQuery;
  });

  const totalDeliverables = filtered.reduce((acc, s) => acc + s.deliverables.length, 0);
  const averageDeliverablesPerService =
    filtered.length > 0 ? Number((totalDeliverables / filtered.length).toFixed(2)) : 0;
  const bilingualServiceCount = filtered.filter((s) => s.bilingualSupport).length;
  const categoryCounts = filtered.reduce<Record<string, number>>((acc, s) => {
    acc[s.category] = (acc[s.category] ?? 0) + 1;
    return acc;
  }, {});
  const servicesByCategory = filtered.reduce<Record<string, string[]>>((acc, s) => {
    if (!acc[s.category]) {
      acc[s.category] = [];
    }
    acc[s.category].push(s.slug);
    return acc;
  }, {});
  const deliverablesIndex = Array.from(new Set(filtered.flatMap((s) => s.deliverables))).sort();

  res.json({
    agency: AGENCY_NAME,
    region: "Northern Cyprus (KKTC)",
    supportedLocales: SUPPORTED_LOCALES,
    categories: Array.from(new Set(AGENCY_SERVICES.map((s) => s.category))),
    categoryCounts,
    servicesByCategory,
    deliverablesIndex,
    totalServices: filtered.length,
    bilingualServiceCount,
    totalDeliverables,
    averageDeliverablesPerService,
    services: filtered,
  });
});

router.get("/deliverables", (req, res) => {
  const rawQuery = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";
  const rawService = typeof req.query.service === "string" ? req.query.service.trim().toLowerCase() : "";

  const deliverables = Array.from(new Set(AGENCY_SERVICES.flatMap((s) => s.deliverables)))
    .sort()
    .map((deliverable) => {
      const services = AGENCY_SERVICES.filter((s) =>
        (s.deliverables as readonly string[]).includes(deliverable),
      ).map((s) => s.slug);
      return {
        deliverable,
        serviceCount: services.length,
        services,
      };
    })
    .filter((entry) => {
      const matchesQuery = !rawQuery || entry.deliverable.toLowerCase().includes(rawQuery);
      const matchesService = !rawService || entry.services.some((slug) => slug === rawService);
      return matchesQuery && matchesService;
    });

  res.json({
    agency: AGENCY_NAME,
    totalDeliverables: deliverables.length,
    deliverables,
  });
});

router.get("/categories", (_req, res) => {
  const categories = Array.from(new Set(AGENCY_SERVICES.map((s) => s.category))).map((category) => {
    const items = AGENCY_SERVICES.filter((s) => s.category === category);
    return {
      category,
      serviceCount: items.length,
      bilingualCount: items.filter((s) => s.bilingualSupport).length,
      deliverables: Array.from(new Set(items.flatMap((s) => s.deliverables))).sort(),
      services: items.map((s) => s.slug),
    };
  });

  res.json({
    agency: AGENCY_NAME,
    totalCategories: categories.length,
    categories,
  });
});

router.get("/services/summary", (_req, res) => {
  const totalServices = AGENCY_SERVICES.length;
  const totalDeliverables = AGENCY_SERVICES.reduce((acc, s) => acc + s.deliverables.length, 0);
  const uniqueDeliverablesCount = new Set(AGENCY_SERVICES.flatMap((s) => s.deliverables)).size;
  const bilingualServices = AGENCY_SERVICES.filter((s) => s.bilingualSupport).length;
  const categories = Array.from(new Set(AGENCY_SERVICES.map((s) => s.category))).map((category) => {
    const items = AGENCY_SERVICES.filter((s) => s.category === category);
    return {
      category,
      serviceCount: items.length,
      deliverableCount: items.reduce((acc, s) => acc + s.deliverables.length, 0),
      slugs: items.map((s) => s.slug),
    };
  });

  res.json({
    agency: AGENCY_NAME,
    totalServices,
    totalDeliverables,
    uniqueDeliverablesCount,
    bilingualCoveragePct: totalServices > 0 ? Math.round((bilingualServices / totalServices) * 100) : 0,
    categories,
  });
});

router.get("/services/search", (req, res) => {
  const query = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";
  const matches = AGENCY_SERVICES.map((service) => {
    const matchedFields: Array<"slug" | "category" | "deliverables"> = [];
    if (!query || service.slug.toLowerCase().includes(query)) matchedFields.push("slug");
    if (!query || service.category.toLowerCase().includes(query)) matchedFields.push("category");
    if (!query || service.deliverables.some((d) => d.toLowerCase().includes(query))) matchedFields.push("deliverables");
    return { service, matchedFields };
  }).filter((item) => !query || item.matchedFields.length > 0);

  res.json({
    agency: AGENCY_NAME,
    query,
    matchCount: matches.length,
    matches,
  });
});

router.get("/services/matrix", (_req, res) => {
  const deliverableCountByCategory = AGENCY_SERVICES.reduce<Record<string, number>>((acc, s) => {
    acc[s.category] = (acc[s.category] ?? 0) + s.deliverables.length;
    return acc;
  }, {});
  const bilingualSlugs = AGENCY_SERVICES.filter((s) => s.bilingualSupport).map((s) => s.slug);

  res.json({
    agency: AGENCY_NAME,
    totalCategories: Object.keys(deliverableCountByCategory).length,
    deliverableCountByCategory,
    bilingualSlugs,
  });
});

router.get("/services/:slug", (req, res) => {
  const normalizedSlug = req.params.slug.trim().toLowerCase();
  const match = AGENCY_SERVICES.find((s) => s.slug === normalizedSlug);
  if (!match) {
    res.status(404).json({ error: "Service not found", slug: normalizedSlug });
    return;
  }
  const relatedServices = AGENCY_SERVICES.filter((s) => s.slug !== match.slug).map((s) => s.slug);
  res.json({
    agency: AGENCY_NAME,
    supportedLocales: SUPPORTED_LOCALES,
    bilingualSupport: match.bilingualSupport,
    deliverableCount: match.deliverables.length,
    relatedServices,
    service: match,
  });
});

export default router;
