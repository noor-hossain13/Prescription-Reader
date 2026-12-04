"use client";
// Landing page — premium "Clinical Emerald" design, fully localized.
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  Camera,
  FileWarning,
  HandCoins,
  Languages,
  MapPinned,
  Plus,
  ShieldCheck,
  ScanLine,
  ShieldAlert,
  Stethoscope,
  Volume2,
  X,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/lib/store";
import { MARKET_STATS } from "@/lib/finance";
import { useI18n } from "@/hooks/use-i18n";
import { HomeDirectorySection } from "@/components/rx/HomeDirectorySection";
import { apiFetch, ApiClientError } from "@/components/rx/shared";
import type { DictKey } from "@/lib/i18n/en";

interface QuickFinding {
  severity: string;
  title: string;
  action: string;
  drugs: string[];
}

interface QuickCheckResponse {
  resolved: Array<{ input: string; brand: string | null; generic: string | null }>;
  findings: QuickFinding[];
  note: string;
}

const PAIN_ICONS = [
  <FileWarning key="1" className="h-5 w-5" />,
  <ShieldAlert key="2" className="h-5 w-5" />,
  <Languages key="3" className="h-5 w-5" />,
  <MapPinned key="4" className="h-5 w-5" />,
];
const STEP_ICONS = [
  <Camera key="1" className="h-4 w-4" />,
  <ScanLine key="2" className="h-4 w-4" />,
  <BadgeCheck key="3" className="h-4 w-4" />,
  <Bot key="4" className="h-4 w-4" />,
  <Volume2 key="5" className="h-4 w-4" />,
  <HandCoins key="6" className="h-4 w-4" />,
];

export function HomeView() {
  const setView = useAppStore((s) => s.setView);
  const { t } = useI18n();
  const [quickMedicines, setQuickMedicines] = useState(["Warf", "Aceclo"]);
  const [quickChecking, setQuickChecking] = useState(false);
  const [quickResult, setQuickResult] = useState<QuickCheckResponse | null>(null);
  const [quickError, setQuickError] = useState<string | null>(null);

  const runQuickCheck = async () => {
    const valid = quickMedicines.map((name) => name.trim()).filter(Boolean);
    if (!valid.length) return;
    setQuickChecking(true);
    setQuickError(null);
    setQuickResult(null);
    try {
      const response = await apiFetch<QuickCheckResponse>("/api/medicines/check", {
        method: "POST",
        body: JSON.stringify({ items: valid.map((name) => ({ name })) }),
      });
      setQuickResult(response);
    } catch (error) {
      setQuickError(error instanceof ApiClientError ? error.message : t("err.generic"));
    } finally {
      setQuickChecking(false);
    }
  };

  const painKeys: Array<[DictKey, DictKey]> = [
    ["home.pain1Title", "home.pain1Body"],
    ["home.pain2Title", "home.pain2Body"],
    ["home.pain3Title", "home.pain3Body"],
    ["home.pain4Title", "home.pain4Body"],
  ];
  const stepKeys: DictKey[] = ["home.step1", "home.step2", "home.step3", "home.step4", "home.step5", "home.step6"];

  return (
    <div className="space-y-16">
      {/* Hero — restrained, clinical split layout */}
      <section className="-mx-4 border-b border-border/70 bg-card px-4 pb-12 pt-10 sm:pb-14 sm:pt-12 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <div className="mx-auto max-w-2xl lg:mx-0">
            <Badge variant="outline" className="gap-1.5 border-border bg-muted/60 text-muted-foreground">
              <Stethoscope className="h-3.5 w-3.5" /> {t("home.badge")}
            </Badge>
            <h1 className="mt-5 max-w-[680px] text-4xl font-bold leading-[1.08] tracking-[-0.035em] text-foreground sm:text-5xl lg:text-[3.5rem]">
              {t("home.hero1")}{" "}
              <span className="text-primary">{t("home.hero2")}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              {t("home.sub")}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button size="lg" className="btn-brand min-h-12 px-5 text-[15px]" onClick={() => setView("scan")}>
                {t("home.ctaDecode")} <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" className="min-h-12 bg-card px-5 text-[15px]" onClick={() => setView("portal")}>
                {t("home.ctaPartners")}
              </Button>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              {[t("home.chipOcr"), t("home.chipRules"), t("home.chipGraph"), t("home.chipTts")].map((item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <BadgeCheck className="h-4 w-4 text-primary" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <Card className="relative mx-auto w-full max-w-xl overflow-hidden rounded-2xl border-border bg-card shadow-soft">
            <div className="flex items-center justify-between border-b border-border/70 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary ring-1 ring-primary-line">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold">{t("home.quickTitle")}</p>
                  <p className="text-[11px] text-muted-foreground">{t("home.quickSubtitle")}</p>
                </div>
              </div>
              <Badge className="gap-1.5 border-0 bg-success-soft text-success">
                <span className="h-1.5 w-1.5 rounded-full bg-success" /> {t("home.quickLive")}
              </Badge>
            </div>
            <CardContent className="space-y-3 p-5">
              {quickMedicines.map((medicine, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary-line bg-primary-soft text-xs font-bold text-primary">
                    {index + 1}
                  </span>
                  <Input
                    value={medicine}
                    onChange={(event) => setQuickMedicines((current) => current.map((item, i) => i === index ? event.target.value : item))}
                    placeholder={t("home.quickMedicinePlaceholder")}
                    className="h-11 bg-card/80"
                    aria-label={`${t("home.quickMedicine")} ${index + 1}`}
                  />
                  {quickMedicines.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 shrink-0"
                      onClick={() => setQuickMedicines((current) => current.filter((_, i) => i !== index))}
                      aria-label={t("common.remove")}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              {quickMedicines.length < 5 && (
                <button
                  type="button"
                  onClick={() => setQuickMedicines((current) => [...current, ""])}
                  className="flex items-center gap-1.5 text-xs font-semibold text-primary"
                >
                  <Plus className="h-3.5 w-3.5" /> {t("home.quickAdd")}
                </button>
              )}
              {quickError && <p className="rounded-lg border border-error-line bg-error-soft px-3 py-2 text-xs text-error">{quickError}</p>}
              {quickResult && (
                <div className={`rounded-xl border p-3 ${quickResult.findings.some((f) => f.severity === "major") ? "border-error-line bg-error-soft/70" : "border-success-line bg-success-soft/70"}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-sm font-bold ${quickResult.findings.some((f) => f.severity === "major") ? "text-error" : "text-success"}`}>
                      {quickResult.findings.length
                        ? t("home.quickFlagged", { count: quickResult.findings.length })
                        : t("home.quickClear")}
                    </p>
                    <Badge variant="outline" className="bg-card/70 text-[10px]">{t("home.quickRules")}</Badge>
                  </div>
                  {quickResult.findings[0] && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {quickResult.findings[0].title}
                    </p>
                  )}
                </div>
              )}
              <Button className="btn-brand h-11 w-full" onClick={() => void runQuickCheck()} disabled={quickChecking}>
                {quickChecking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                {quickChecking ? t("home.quickChecking") : t("home.quickCheck")}
              </Button>
              <p className="text-center text-[10px] leading-relaxed text-muted-foreground">{t("home.quickDisclaimer")}</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Stats band — glass card over the mesh */}
      <section className="relative -mt-10 grid gap-px overflow-hidden rounded-2xl border border-border bg-card shadow-soft sm:grid-cols-3">
        <div className="p-6 text-center sm:p-7 sm:text-left">
          <p className="stat-figure text-3xl font-extrabold text-primary">US$ {MARKET_STATS.marketUsdB}B</p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {t("home.statMarket", { growth: MARKET_STATS.marketGrowthPct })}
          </p>
        </div>
        <div className="border-t border-border/80 p-6 text-center sm:border-l sm:border-t-0 sm:p-7 sm:text-left">
          <p className="stat-figure text-3xl font-extrabold text-primary">{MARKET_STATS.retailPharmacies}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t("home.statPharmacies")}</p>
        </div>
        <div className="border-t border-border/80 p-6 text-center sm:border-l sm:border-t-0 sm:p-7 sm:text-left">
          <p className="stat-figure text-3xl font-extrabold text-primary">100%</p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t("home.statHandwritten")}</p>
        </div>
        <p className="col-span-full border-t border-dashed border-border bg-muted/60 px-6 py-2 text-center text-[11px] text-muted-foreground sm:text-left">
          {t("home.sources")}
        </p>
      </section>

      {/* National Healthcare Directory finder — location search, shortcuts, nearby, emergency */}
      <HomeDirectorySection />

      {/* Problem */}
      <section className="space-y-7">
        <div className="mx-auto max-w-2xl text-center">
          <p className="divider-label mb-3">OshudhScan</p>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("home.painTitle")}</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">{t("home.painSub")}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {painKeys.map(([title, body], i) => (
            <Card key={i} className="card-hover shadow-soft">
              <CardContent className="flex gap-4 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-error-soft to-error-line text-error ring-1 ring-error-line/70">
                  {PAIN_ICONS[i]}
                </span>
                <div>
                  <h3 className="font-semibold leading-snug">{t(title)}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t(body)}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works strip */}
      <section className="space-y-7">
        <div className="mx-auto max-w-xl text-center">
          <p className="divider-label mb-3">{t("home.demo")}</p>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("home.stepsTitle")}</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {stepKeys.map((key, i) => (
            <Card key={i} className="card-hover border-dashed shadow-soft">
              <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
                <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-brand-deep text-white shadow-soft">
                  {STEP_ICONS[i]}
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] font-bold text-primary ring-1 ring-primary-line">
                    {i + 1}
                  </span>
                </span>
                <span className="text-xs font-semibold leading-tight">{t(key)}</span>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="text-center">
          <Button className="btn-brand" onClick={() => setView("scan")}>
            {t("home.demo")} <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        </div>
      </section>

      {/* For pharmacies teaser — deep navy panel */}
      <section className="panel-deep grid items-center gap-8 rounded-3xl p-7 text-slate-50 shadow-lift sm:p-10 lg:grid-cols-2">
        <div className="space-y-4">
          <Badge className="gap-1 border-0 bg-teal/90 text-teal-strong">{t("home.forOwners")}</Badge>
          <h2 className="text-2xl font-bold leading-snug sm:text-3xl">{t("home.ownerTitle")}</h2>
          <p className="text-sm leading-relaxed text-slate-300/80 sm:text-base">{t("home.ownerBody")}</p>
          <Button variant="secondary" className="mt-2 bg-white text-brand-deep hover:bg-white/90" onClick={() => setView("portal")}>
            {t("home.ownerCta")} <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-2 text-center min-[480px]:grid-cols-3 min-[480px]:gap-3">
          <div className="rounded-2xl bg-slate-950/40 p-4 ring-1 ring-teal-400/25">
            <p className="stat-figure text-2xl font-bold text-teal-300">৳{MARKET_STATS.leadValueBdt}</p>
            <p className="mt-1 text-[11px] leading-tight text-slate-400/80">{t("home.kpiLead")}</p>
          </div>
          <div className="rounded-2xl bg-slate-950/40 p-4 ring-1 ring-teal-400/25">
            <p className="stat-figure text-2xl font-bold text-teal-300">৳{MARKET_STATS.avgBasketBdt}</p>
            <p className="mt-1 text-[11px] leading-tight text-slate-400/80">{t("home.kpiBasket")}</p>
          </div>
          <div className="rounded-2xl bg-slate-950/40 p-4 ring-1 ring-teal-400/25">
            <p className="stat-figure text-2xl font-bold text-teal-300">1.7×</p>
            <p className="mt-1 text-[11px] leading-tight text-slate-400/80">{t("home.kpiRoi")}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
