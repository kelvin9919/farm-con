import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Sprout,
  Leaf,
  Tractor,
  Building,
  TrendingUp,
  Users,
  Award,
  MapPin,
  Phone,
  Mail,
  Clock,
  Menu,
  CheckCircle2,
  ScanLine,
  LineChart,
  Cpu,
  Compass,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { toast } from "sonner";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useServerFn } from "@tanstack/react-start";
import { submitConsultation, getCmsContent } from "@/lib/cms.functions";
import { getCheonanStats } from "@/lib/kosis.functions";
import { useQuery } from "@tanstack/react-query";
import heroImg from "@/assets/farmers-hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "홍길동 | 천안시농업기술센터 모바일 컨설턴트" },
      { name: "description", content: "현장 영농 지도부터 스마트팜 도입, 귀농 정착까지 — 천안시농업기술센터 모바일 컨설턴트 홍길동의 현장 맞춤형 농업 상담." },
      { property: "og:title", content: "홍길동 농업 모바일 컨설턴트" },
      { property: "og:description", content: "천안 농업의 내일을 함께 고민합니다." },
    ],
  }),
  component: Index,
});

const HERO_IMG = heroImg;
const FEATURE_IMG =
  "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1800&q=80";

function scrollToContact(e: React.MouseEvent<HTMLAnchorElement>) {
  e.preventDefault();
  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Index() {
  const [consultType, setConsultType] = useState<"visit" | "center" | "phone">("visit");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", phone: "", crop: "", message: "" });
  const [errors, setErrors] = useState({ name: "", phone: "" });
  const [submitting, setSubmitting] = useState(false);
  const submit = useServerFn(submitConsultation);
  const cmsFn = useServerFn(getCmsContent);
  const cms = useQuery({ queryKey: ["cms-public"], queryFn: () => cmsFn() });
  const kosisFn = useServerFn(getCheonanStats);
  const kosis = useQuery({ queryKey: ["kosis-cheonan"], queryFn: () => kosisFn(), staleTime: 1000 * 60 * 60 });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: "" }));
  };
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((p) => ({ ...p, phone: e.target.value.replace(/[^0-9-]/g, "") }));
    setErrors((p) => ({ ...p, phone: "" }));
  };
  const [honeypot, setHoneypot] = useState("");
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ne = {
      name: formData.name.trim() ? "" : "성함을 입력해 주세요.",
      phone: formData.phone.trim() ? "" : "연락처를 입력해 주세요.",
    };
    setErrors(ne);
    if (ne.name || ne.phone) return;
    // Honeypot: silently drop bot submissions
    if (honeypot) {
      toast.success("상담 신청이 완료되었습니다. 지도사가 신속하게 연락드리겠습니다!");
      return;
    }
    setSubmitting(true);
    try {
      await submit({
        data: {
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          crop: formData.crop.trim() || null,
          consult_type: consultType,
          message: formData.message.trim() || null,
          website: "",
        },
      });
      toast.success("상담 신청이 완료되었습니다. 지도사가 신속하게 연락드리겠습니다!");
      setFormData({ name: "", phone: "", crop: "", message: "" });
      setConsultType("visit");
      setErrors({ name: "", phone: "" });
    } catch (err: any) {
      toast.error(err.message ?? "전송에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  };


  const navLinks = [
    { href: "#services", label: "서비스" },
    { href: "#process", label: "프로세스" },
    { href: "#voices", label: "후기" },
    { href: "#contact", label: "상담신청" },
  ];

  return (
    <main className="bg-black text-zinc-900">
      {/* Floating glass nav */}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 sm:top-6">
        <nav
          aria-label="주요 메뉴"
          className="pointer-events-auto flex w-full max-w-3xl items-center justify-between rounded-full p-1.5 pl-5 text-white shadow-[0_10px_40px_-12px_rgba(0,0,0,0.5)] glass-strong"
        >
          <a href="#top" className="flex items-center gap-2 text-sm font-semibold tracking-tight">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--color-emerald)]/90 text-zinc-950">
              <Sprout className="h-4 w-4" aria-hidden />
            </span>
            <span className="hidden sm:inline">홍길동 · 농업컨설팅</span>
            <span className="sm:hidden">홍길동</span>
          </a>
          <div className="hidden items-center gap-1 md:flex">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="rounded-full px-4 py-2 text-base font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                {l.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <a
              href="#contact"
              onClick={scrollToContact}
              className="hidden items-center gap-2 rounded-full bg-white py-2 pl-4 pr-1.5 text-sm font-medium text-zinc-900 transition hover:scale-[1.03] sm:flex"
            >
              상담 신청
              <span className="grid h-8 w-8 place-items-center rounded-full bg-zinc-900 text-white transition group-hover:bg-zinc-700">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </a>
            <Link
              to="/auth"
              className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              aria-label="관리자 로그인"
              title="관리자 로그인"
            >
              <Shield className="h-5 w-5" />
            </Link>
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <button
                className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white md:hidden"
                aria-label="메뉴 열기"
              >
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-3/4 max-w-sm border-l border-white/10 bg-zinc-950 text-white">
              <SheetTitle className="sr-only">메뉴</SheetTitle>
              <nav className="mt-10 flex flex-col gap-2">
                {navLinks.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-2xl px-4 py-3 text-lg font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
                  >
                    {l.label}
                  </a>
                ))}
                <a
                  href="#contact"
                  onClick={(e) => { setMobileMenuOpen(false); scrollToContact(e); }}
                  className="mt-3 flex items-center justify-between rounded-2xl bg-[var(--color-emerald)] px-5 py-4 text-base font-semibold text-zinc-950"
                >
                  지금 상담 신청 <ArrowUpRight className="h-5 w-5" />
                </a>
              </nav>
            </SheetContent>
          </Sheet>
          </div>
        </nav>
      </div>

      {/* Outer dark canvas */}
      <div id="top" className="bg-black px-2 pt-2 sm:px-3 sm:pt-3">
        {/* ============ HERO ============ */}
        <section className="relative grain h-[92vh] min-h-[640px] overflow-hidden rounded-[2.5rem] bg-zinc-950">
          {/* Bg image */}
          <img
            src={HERO_IMG}
            alt="천안 농가의 현장 작업 모습"
            aria-hidden
            className="absolute inset-0 h-full w-full scale-105 object-cover opacity-90 brightness-110"
          />
          {/* Bottom-heavy gradient */}
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(9,9,11,0.05) 0%, rgba(9,9,11,0.12) 40%, rgba(9,9,11,0.62) 100%)",
            }}
          />
          {/* Massive backdrop text */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-[-4vw] flex justify-center text-white/[0.03] blur-[2px]"
          >
            <span className="font-display font-black leading-none tracking-[-0.06em]" style={{ fontSize: "22vw" }}>
              AGRI
            </span>
          </div>
          {/* Grain */}
          <div aria-hidden className="grain-overlay rounded-[2.5rem]" />

          {/* Content */}
          <div className="relative mx-auto flex h-full max-w-[1600px] flex-col px-5 pb-12 pt-28 sm:px-8 md:pt-32 lg:flex-row lg:items-end lg:gap-12">
            {/* Left: copy */}
            <div className="flex-1 animate-fade-up text-white">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-emerald)]" />
                <span className="eyebrow text-white/80">Cheonan · Agri Consultant</span>
              </div>
              <h1 className="mt-7 max-w-[14ch] text-[36px] font-extrabold leading-[1.2] md:text-[48px]">
                천안 농업의<br />
                <span className="text-white/60">내일을 함께</span><br />
                고민합니다.
              </h1>
              <p className="mt-7 max-w-xl text-base leading-[1.7] text-white/70 md:text-[17px]">
                현장 진단부터 스마트팜 도입, 경영 컨설팅까지.
                30년 경력의 농업 모바일 컨설턴트 <span className="text-white">홍길동</span>이
                직접 농가를 찾아 답을 드립니다.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <a
                  href="#contact"
                  onClick={scrollToContact}
                  className="group inline-flex items-center gap-3 rounded-full bg-white py-2 pl-6 pr-2 text-base font-bold text-zinc-900 transition hover:scale-[1.04]"
                >
                  지금 바로 농업 상담 신청하기
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-zinc-900 text-white transition group-hover:bg-zinc-700">
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </a>
                <a
                  href="#services"
                  className="rounded-full border border-white/20 px-6 py-3 text-base font-bold text-white/90 transition hover:border-white/40 hover:bg-white/5"
                >
                  서비스 살펴보기
                </a>
              </div>
            </div>

            {/* Right: glass stat stack */}
            <aside className="mt-10 flex w-full max-w-md flex-row gap-3 lg:mt-0 lg:w-auto lg:flex-col">
              {(() => {
                const icons = [Users, TrendingUp, Award];
                const fallback = [
                  { value: "1,200+", label: "누적 농가 상담" },
                  { value: "500+", label: "현장 기술 지도" },
                  { value: "50+", label: "관내 협력 농가" },
                ];
                const items = (cms.data?.stats?.length ? cms.data.stats : fallback).slice(0, 3);
                return items.map((s: any, idx: number) => {
                  const Icon = icons[idx] ?? Users;
                  const v = s.value;
                  const l = s.label;
                  return (
                <div
                  key={l}
                  className="glass animate-fade-up flex-1 rounded-3xl p-5 text-white lg:w-64"
                  style={{ animationDelay: `${0.2 + idx * 0.1}s` }}
                >
                  <div className="flex items-center justify-between">
                    <Icon className="h-4 w-4 text-[var(--color-emerald)]" aria-hidden />
                    <span className="eyebrow text-white/50">Metric</span>
                  </div>
                  <div className="mt-6 text-3xl font-semibold tracking-tight">{v}</div>
                  <div className="mt-1 text-sm text-white/60">{l}</div>
                </div>
                  );
                });
              })()}
            </aside>
          </div>
        </section>
      </div>

      {/* ============ FEATURE / SERVICES GRID ============ */}
      <section id="services" className="bg-[var(--color-zinc-surface)] px-2 py-3 sm:px-3 sm:py-4">
        <div className="rounded-[2.5rem] bg-white px-6 py-20 md:px-10 md:py-28">
          <div className="mx-auto grid max-w-[1500px] gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Left: sticky header */}
            <div className="lg:sticky lg:top-32 lg:self-start">
              <span className="eyebrow text-zinc-500">Services / 03</span>
              <h2 className="mt-4 text-[26px] font-bold leading-[1.25] md:text-[32px]">
                현장에서<br />바로 통하는<br />
                <span className="text-zinc-400">컨설팅 시스템.</span>
              </h2>
              <p className="mt-6 max-w-md text-base leading-[1.7] text-zinc-500">
                작물·토양·경영, 세 가지 축으로 농가의 문제를 진단합니다.
                각 분야 30년 현장 데이터가 기준입니다.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-7 sm:grid-cols-2 sm:max-w-md">
                {[
                  { i: ScanLine, t: "토양 / 병해충 진단" },
                  { i: Tractor, t: "재배 기술 지도" },
                  { i: Cpu, t: "스마트팜 도입" },
                  { i: LineChart, t: "경영 진단" },
                  { i: Compass, t: "귀농 정착" },
                  { i: Building, t: "공모사업 매칭" },
                ].map(({ i: Icon, t }) => (
                  <div key={t} className="flex items-start gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-zinc-100 text-zinc-900">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="pt-1.5 text-base font-medium leading-[1.7] text-zinc-700">{t}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: large display card */}
            <div className="space-y-5">
              <article className="group relative overflow-hidden rounded-[2rem] border border-zinc-100 bg-zinc-100">
                <div className="aspect-[4/5] overflow-hidden">
                  <img
                    src={FEATURE_IMG}
                    alt="스마트팜 내부 모습"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                {/* Floating glass analysis */}
                <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white/85 p-5 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.35)] backdrop-blur-xl ring-1 ring-white/60 md:bottom-7 md:left-7 md:right-auto md:w-[340px]">
                  <div className="flex items-center justify-between">
                    <span className="eyebrow text-zinc-500">System Analysis</span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-emerald)]" />
                      Active
                    </span>
                  </div>
                  <div className="mt-4 space-y-3">
                    {[
                      { k: "토양 상태", v: 86 },
                      { k: "병해충 리스크", v: 22 },
                      { k: "수확 예측", v: 71 },
                    ].map((r) => (
                      <div key={r.k}>
                        <div className="flex justify-between text-[12px] text-zinc-600">
                          <span>{r.k}</span>
                          <span className="font-semibold text-zinc-900">{r.v}%</span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                          <div
                            className="h-full rounded-full bg-zinc-900"
                            style={{ width: `${r.v}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </article>

              {/* Three core service cards */}
              <div className="grid gap-3 sm:grid-cols-3">
                {(cms.data?.services?.length
                  ? cms.data.services.map((x: any) => ({ t: x.title, d: x.description }))
                  : [
                      { t: "현장 맞춤형 영농 지도", d: "토양·병해충 진단과 방제 타이밍을 직접 잡아드립니다." },
                      { t: "농업 경영 & 컨설팅", d: "공모사업 매칭, 스마트팜 도입, 소득 진단." },
                      { t: "귀농·귀촌 초기 정착", d: "천안 기후에 맞는 작물 추천과 기초 교육." },
                    ]
                ).map((s: { t: string; d: string }) => (
                  <div
                    key={s.t}
                    className="rounded-2xl border border-zinc-100 bg-white p-5 transition hover:-translate-y-1 hover:border-zinc-200 hover:shadow-[0_12px_30px_-12px_rgba(0,0,0,0.12)]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[var(--color-emerald)]" aria-hidden />
                    <h3 className="mt-3 text-[20px] font-bold leading-[1.3] md:text-[22px]">{s.t}</h3>
                    <p className="mt-2 text-base leading-[1.7] text-zinc-500">{s.d}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ KOSIS · CHEONAN AGRI STATS ============ */}
      <section id="region-stats" className="bg-[var(--color-zinc-surface)] px-2 pb-3 sm:px-3 sm:pb-4">
        <div className="rounded-[2.5rem] bg-white px-6 py-16 md:px-10 md:py-20">
          <div className="mx-auto max-w-[1500px]">
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <div>
                <span className="eyebrow text-zinc-500">Region · KOSIS</span>
                <h2 className="mt-3 text-[26px] font-bold leading-[1.25] md:text-[32px]">
                  천안 농업 현황<br />
                  <span className="text-zinc-400">데이터로 먼저 살핍니다.</span>
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-[1.7] text-zinc-500">
                통계청 KOSIS 공유서비스 기반 천안시 농업·인구 지표.
                컨설팅은 이 데이터에서 출발합니다.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(kosis.data?.items ?? []).map((s) => (
                <div key={s.key} className="rounded-2xl border border-zinc-100 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-18px_rgba(0,0,0,0.15)]">
                  <div className="flex items-center justify-between">
                    <span className="eyebrow text-zinc-500">{s.label}</span>
                    <span className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                      s.live ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-zinc-600",
                    )}>
                      <span className={cn("h-1.5 w-1.5 rounded-full", s.live ? "bg-[var(--color-emerald)]" : "bg-zinc-400")} />
                      {s.live ? "Live" : `${s.asOf ?? ""}`}
                    </span>
                  </div>
                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="text-3xl font-bold tabular-nums text-zinc-900 md:text-4xl">{s.value}</span>
                    <span className="text-base font-medium text-zinc-500">{s.unit}</span>
                  </div>
                  <div className="mt-4 border-t border-zinc-100 pt-3 text-xs text-zinc-500">{s.source}</div>
                </div>
              ))}
              {kosis.isLoading && Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-40 animate-pulse rounded-2xl bg-zinc-100" />
              ))}
            </div>
            <p className="mt-6 text-xs text-zinc-400">
              출처: 통계청 KOSIS 공유서비스 · 행정안전부 주민등록 · 농림어업조사 · 작물생산조사
            </p>
          </div>
        </div>
      </section>

      {/* ============ DARK PRODUCTIVITY / PROCESS ============ */}
      <section id="process" className="bg-[var(--color-zinc-surface)] px-2 pb-3 sm:px-3 sm:pb-4">

        <div className="grain relative overflow-hidden rounded-[2.5rem] bg-[#18181B] px-6 py-20 md:px-12 md:py-28">
          {/* line art grid */}
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
          />
          <div aria-hidden className="grain-overlay rounded-[2.5rem]" />

          <div className="relative mx-auto grid max-w-[1500px] gap-12 lg:grid-cols-2 lg:gap-20">
            <div className="text-white">
              <span className="eyebrow text-white/50">How it works</span>
              <h2 className="mt-4 text-[26px] font-bold leading-[1.25] md:text-[32px]">
                상담은 단순하게,<br />결과는 분명하게.
              </h2>
              <p className="mt-5 max-w-md text-base leading-[1.7] text-white/60">
                신청부터 현장 방문, 후속 지원까지 한 사이클.
                과정은 짧고, 농가가 얻는 답은 길게 갑니다.
              </p>

              <ol className="mt-10 space-y-4">
                {[
                  { n: "01", t: "신청 & 사전 인터뷰", d: "전화 또는 양식으로 신청하면 지도사가 사전 상담을 진행합니다." },
                  { n: "02", t: "현장 진단 & 처방", d: "토양·작물·시설을 직접 살피고 맞춤 처방을 드립니다." },
                  { n: "03", t: "후속 모니터링", d: "필요한 시점마다 재방문 또는 원격으로 결과를 점검합니다." },
                ].map((s) => (
                  <li
                    key={s.n}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm transition hover:bg-white/[0.07]"
                  >
                    <div className="flex items-start gap-5">
                      <span className="text-2xl font-semibold tabular-nums text-[var(--color-emerald)]">{s.n}</span>
                      <div>
                        <h3 className="text-[20px] font-bold leading-[1.3] text-white md:text-[22px]">{s.t}</h3>
                        <p className="mt-1 text-base leading-[1.7] text-white/60">{s.d}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Mock window */}
            <div className="relative" style={{ perspective: "1400px" }}>
              <div
                className="relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.7)]"
                style={{ transform: "rotate(3deg)" }}
              >
                <div className="flex items-center gap-2 border-b border-white/10 bg-zinc-950/80 px-4 py-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="ml-3 text-[11px] text-white/40">field-report · 천안 성환읍</span>
                </div>
                <div className="space-y-3 p-5 text-[12.5px] leading-relaxed text-white/80">
                  <div className="glass rounded-xl p-3 font-mono">
                    <span className="text-[var(--color-emerald)]">▸ diagnose</span>{" "}
                    <span className="text-white/60">--crop=pear --region=seonghwan</span>
                  </div>
                  <div className="glass rounded-xl p-3">
                    <div className="eyebrow text-white/50">Soil pH</div>
                    <div className="mt-1 text-lg font-semibold text-white">6.2 <span className="text-xs font-normal text-white/50">/ 적정범위</span></div>
                  </div>
                  <div className="glass rounded-xl p-3">
                    <div className="eyebrow text-white/50">권장 조치</div>
                    <ul className="mt-2 space-y-1.5 text-sm font-light text-white/75">
                      <li>· 검은별무늬병 1차 방제 (D+3)</li>
                      <li>· 칼슘 엽면시비 시기 조정</li>
                      <li>· 적과 작업 1주 단축</li>
                    </ul>
                  </div>
                  <div className="glass rounded-xl p-3 font-mono text-[var(--color-emerald)]">
                    ✓ report sent to farmer
                  </div>
                </div>
              </div>
              {/* Bounce status tag */}
              <div className="animate-bounce-soft absolute -bottom-4 right-6 rounded-full bg-[var(--color-emerald)] px-4 py-2 text-xs font-semibold text-zinc-950 shadow-lg">
                실시간 분석 중
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ VOICES / BENTO ============ */}
      <section id="voices" className="bg-[var(--color-zinc-surface)] px-2 pb-3 sm:px-3 sm:pb-4">
        <div className="rounded-[2.5rem] bg-white px-6 py-20 md:px-10 md:py-24">
          <div className="mx-auto max-w-[1500px]">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <div>
                <span className="eyebrow text-zinc-500">Voices from the field</span>
                <h2 className="mt-3 text-[26px] font-bold leading-[1.25] md:text-[32px]">
                  농가의 말이<br />가장 정확합니다.
                </h2>
              </div>
              <a
                href="#contact"
                onClick={scrollToContact}
                className="group inline-flex items-center gap-3 rounded-full bg-zinc-900 py-2 pl-5 pr-1.5 text-base font-bold text-white transition hover:scale-[1.03]"
              >
                내 농가도 신청
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-zinc-900 transition group-hover:bg-zinc-200">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {(() => {
                const imgs = [
                  "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&q=80",
                  "https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=1200&q=80",
                  "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1200&q=80",
                ];
                const fallback = [
                  { q: "올해 병해충 때문에 막막했는데, 홍길동 지도사님이 직접 찾아와 방제 타이밍을 짚어주신 덕분에 위기를 넘겼습니다.", n: "김OO 씨", r: "성환읍 · 배 농가" },
                  { q: "귀농 후 작물 선택이 고민이었는데, 데이터 기반으로 천안 기후에 맞는 품종을 추천해 주셔서 큰 도움이 됐습니다.", n: "박OO 씨", r: "입장면 · 청년농부" },
                  { q: "스마트팜 공모사업 매칭부터 운영까지, 막연하던 것들이 한 줄로 정리됐습니다.", n: "정OO 씨", r: "병천면 · 시설농가" },
                ];
                const items = (cms.data?.testimonials?.length
                  ? cms.data.testimonials.map((t: any) => ({ q: t.quote, n: t.author, r: "" }))
                  : fallback
                ).slice(0, 3);
                return items.map((c: { q: string; n: string; r: string }, idx: number) => ({ ...c, img: imgs[idx] ?? imgs[0] }));
              })().map((c) => (
                <article
                  key={c.n}
                  className="group overflow-hidden rounded-[2rem] border border-zinc-100 bg-white transition hover:-translate-y-1 hover:shadow-[0_24px_50px_-20px_rgba(0,0,0,0.18)]"
                >
                  <div className="relative h-40 overflow-hidden">
                    <img src={c.img} alt="" aria-hidden className="h-full w-full object-cover transition group-hover:scale-105" />
                    <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 to-transparent" />
                    <span className="absolute bottom-3 left-4 eyebrow text-white/80">Testimonial</span>
                  </div>
                  <div className="p-6">
                    <p className="text-base leading-[1.7] text-zinc-700">“{c.q}”</p>
                    <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4">
                      <div>
                        <div className="text-base font-bold text-zinc-900">{c.n}</div>
                        <div className="text-base text-zinc-500">{c.r}</div>
                      </div>
                      <a
                        href="#contact"
                        onClick={scrollToContact}
                        className="grid h-9 w-9 place-items-center rounded-full bg-zinc-100 text-zinc-900 transition hover:bg-zinc-900 hover:text-white"
                        aria-label="상담 신청"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ CONTACT ============ */}
      <section id="contact" className="bg-[var(--color-zinc-surface)] px-2 pb-3 sm:px-3 sm:pb-4">
        <div className="grain relative overflow-hidden rounded-[2.5rem] bg-[#0a0a0a] px-6 py-20 md:px-12 md:py-28">
          <div aria-hidden className="grain-overlay rounded-[2.5rem]" />
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(60% 50% at 80% 0%, rgba(52,211,153,0.15), transparent 60%), linear-gradient(180deg, transparent, rgba(0,0,0,0.6))",
            }}
          />
          <div className="relative mx-auto grid max-w-[1500px] gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
            <div className="text-white">
              <span className="eyebrow text-white/50">Get in touch</span>
              <h2 className="mt-4 text-[26px] font-bold leading-[1.25] md:text-[32px]">
                상담 신청.<br />
                <span className="text-white/50">1~2일 안에 답변드립니다.</span>
              </h2>
              <p className="mt-6 max-w-md text-base leading-[1.7] text-white/65">
                양식을 채워주시면 지도사가 사전 상담 후 일정을 잡아드립니다.
                긴급한 사안은 전화 상담이 가장 빠릅니다.
              </p>

              <ul className="mt-10 space-y-4 text-base leading-[1.7] text-white/85">
                <li className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10">
                    <Phone className="h-4 w-4 text-[var(--color-emerald)]" />
                  </span>
                  <div>
                    <a href="tel:041-521-5000" className="font-bold text-white hover:underline">041-521-5000</a>
                    <div className="text-base text-white/55">평일 09:00 ~ 18:00</div>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10">
                    <Mail className="h-4 w-4 text-[var(--color-emerald)]" />
                  </span>
                  <div>hong.gildong@cheonan.go.kr</div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10">
                    <MapPin className="h-4 w-4 text-[var(--color-emerald)]" />
                  </span>
                  <div>충청남도 천안시 동남구 풍세면 풍세로 706<br />천안시농업기술센터</div>
                </li>
              </ul>
            </div>

            {/* Glass form card */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="glass-strong rounded-3xl p-6 text-white shadow-2xl md:p-9"
            >
              {/* honeypot — hidden from users, must remain empty */}
              <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
                <label>
                  Website
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </label>
              </div>
              <div className="grid gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="name" className="text-base text-white/80">성함 *</Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="홍길동"
                    aria-invalid={!!errors.name}
                    className={cn(
                      "h-14 rounded-xl border-white/15 bg-white/5 text-base text-white placeholder:text-white/40 focus-visible:border-[var(--color-emerald)] focus-visible:ring-[var(--color-emerald)]/40 md:text-base",
                      errors.name && "border-destructive/80",
                    )}
                  />
                  {errors.name && <p className="text-base text-destructive">{errors.name}</p>}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone" className="text-base text-white/80">연락처 *</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    value={formData.phone}
                    onChange={handlePhoneChange}
                    placeholder="010-0000-0000"
                    aria-invalid={!!errors.phone}
                    className={cn(
                      "h-14 rounded-xl border-white/15 bg-white/5 text-base text-white placeholder:text-white/40 focus-visible:border-[var(--color-emerald)] focus-visible:ring-[var(--color-emerald)]/40 md:text-base",
                      errors.phone && "border-destructive/80",
                    )}
                  />
                  {errors.phone && <p className="text-base text-destructive">{errors.phone}</p>}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="crop" className="text-base text-white/80">재배 작물</Label>
                  <Input
                    id="crop"
                    name="crop"
                    value={formData.crop}
                    onChange={handleChange}
                    placeholder="예) 배, 토마토, 벼"
                    className="h-14 rounded-xl border-white/15 bg-white/5 text-base text-white placeholder:text-white/40 focus-visible:border-[var(--color-emerald)] focus-visible:ring-[var(--color-emerald)]/40 md:text-base"
                  />
                </div>
                <div className="grid gap-3">
                  <Label className="text-base text-white/80">상담 유형</Label>
                  <RadioGroup
                    value={consultType}
                    onValueChange={(v) => setConsultType(v as "visit" | "center" | "phone")}
                    name="consultType"
                    className="grid gap-2 sm:grid-cols-3"
                  >
                    {[
                      { v: "visit", l: "현장 방문" },
                      { v: "center", l: "센터 내방" },
                      { v: "phone", l: "전화 상담" },
                    ].map((o) => (
                      <label
                        key={o.v}
                        htmlFor={`type-${o.v}`}
                        className={cn(
                          "flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-base leading-[1.7] transition hover:bg-white/10",
                          consultType === o.v && "border-[var(--color-emerald)] bg-[var(--color-emerald)]/10",
                        )}
                      >
                        <RadioGroupItem value={o.v} id={`type-${o.v}`} className="border-white/40 text-[var(--color-emerald)]" />
                        <span>{o.l}</span>
                      </label>
                    ))}
                  </RadioGroup>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="message" className="text-base text-white/80">상담 내용</Label>
                  <Textarea
                    id="message"
                    name="message"
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="현재 농가 상황이나 궁금한 점을 자유롭게 적어 주세요."
                    className="rounded-xl border-white/15 bg-white/5 text-base text-white placeholder:text-white/40 focus-visible:border-[var(--color-emerald)] focus-visible:ring-[var(--color-emerald)]/40 md:text-base"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="group mt-2 inline-flex h-14 w-full items-center justify-between gap-3 rounded-full bg-white pl-6 pr-2 text-base font-medium text-zinc-900 transition hover:scale-[1.02] hover:bg-white"
                >
                  {submitting ? "전송 중..." : "상담 신청서 보내기"}
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-zinc-900 text-white transition group-hover:bg-zinc-700">
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </Button>
                <p className="flex items-center gap-2 text-base text-white/55">
                  <Clock className="h-3.5 w-3.5" /> 영업일 기준 1~2일 내 회신드립니다.
                </p>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="bg-black px-2 pb-2 sm:px-3 sm:pb-3">
        <div className="rounded-[2.5rem] bg-[#0a0a0a] px-6 py-14 text-white md:px-12">
          <div className="mx-auto grid max-w-[1500px] gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-2 text-base font-semibold">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--color-emerald)] text-zinc-950">
                  <Sprout className="h-4 w-4" />
                </span>
                천안시농업기술센터
              </div>
              <p className="mt-4 max-w-sm text-base leading-[1.7] text-white/55">
                현장 중심 컨설팅으로 천안 농업의 미래를 함께 만들어 갑니다.
                농업 모바일 컨설턴트 홍길동.
              </p>
            </div>
            <div className="text-base leading-[1.7] text-white/70">
              <div className="eyebrow text-white/40">주소</div>
              <p className="mt-3 leading-[1.7]">충청남도 천안시 동남구<br />풍세면 풍세로 706</p>
            </div>
            <div className="text-base leading-[1.7] text-white/70">
              <div className="eyebrow text-white/40">문의</div>
              <p className="mt-3 leading-[1.7]">
                <a href="tel:041-521-5000" className="text-white hover:underline">041-521-5000</a><br />
                hong.gildong@cheonan.go.kr<br />
                평일 09:00 ~ 18:00
              </p>
            </div>
          </div>
          <div className="mx-auto mt-10 flex max-w-[1500px] flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} 천안시농업기술센터 · 농업 모바일 컨설턴트 홍길동.</p>
            <p className="flex items-center gap-3">
              <a href="/admin" className="hover:text-white/70">관리자</a>
              <span className="flex items-center gap-2"><Leaf className="h-3 w-3" /> Cheonan Agricultural Technology Center</span>
            </p>
          </div>
        </div>
      </footer>

      {/* Floating direct call (mobile) */}
      <a
        href="tel:041-521-5000"
        className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-[var(--color-emerald)] text-zinc-950 shadow-[0_15px_40px_-10px_rgba(52,211,153,0.6)] ring-1 ring-white/30 transition hover:scale-110 md:hidden"
        aria-label="전화 상담하기"
      >
        <Phone className="h-6 w-6" />
      </a>
    </main>
  );
}
