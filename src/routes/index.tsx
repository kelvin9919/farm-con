import { createFileRoute } from "@tanstack/react-router";
import { Sprout, Leaf, Tractor, Users, Award, TrendingUp, MapPin, Phone, Mail, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "홍길동 농업 모바일 컨설턴트 | 천안시농업기술센터" },
      { name: "description", content: "천안시농업기술센터 농업 모바일 컨설턴트 홍길동 — 작물 재배, 병해충 관리, 스마트팜 도입까지 현장 맞춤형 농업 상담을 제공합니다." },
      { property: "og:title", content: "홍길동 농업 모바일 컨설턴트" },
      { property: "og:description", content: "천안 농업의 내일을 함께 고민합니다. 지금 바로 상담을 신청하세요." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="min-h-dvh bg-background text-foreground">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <a href="#top" className="flex items-center gap-2 font-display text-lg font-bold text-primary">
            <Sprout className="h-6 w-6" aria-hidden />
            <span>홍길동 컨설턴트</span>
          </a>
          <nav aria-label="주요 메뉴" className="hidden gap-7 text-base font-medium text-muted-foreground md:flex">
            <a href="#services" className="hover:text-primary">서비스</a>
            <a href="#stats" className="hover:text-primary">성과</a>
            <a href="#testimonials" className="hover:text-primary">후기</a>
            <a href="#contact" className="hover:text-primary">상담신청</a>
          </nav>
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <a href="#contact">상담 신청</a>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section
        id="top"
        className="relative overflow-hidden"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div
          aria-hidden
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, oklch(0.85 0.15 125 / 0.4), transparent 40%), radial-gradient(circle at 80% 60%, oklch(0.95 0.05 100 / 0.3), transparent 45%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-5 py-20 md:py-28 lg:py-32">
          <div className="max-w-3xl text-primary-foreground">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-4 py-1.5 text-sm font-medium ring-1 ring-primary-foreground/25">
              <Leaf className="h-4 w-4" aria-hidden />
              천안시농업기술센터 · 농업 모바일 컨설턴트
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-tight md:text-5xl lg:text-6xl">
              천안 농업의 내일을<br />함께 고민합니다.
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-primary-foreground/90 md:text-xl">
              현장을 직접 찾아가 작물 진단부터 스마트팜 도입, 경영 개선까지 맞춤형으로 도와드립니다.
              30년 경력의 농업 전문가 <strong className="font-semibold">홍길동</strong> 컨설턴트와 함께 더 나은 수확을 준비하세요.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="secondary" className="h-14 px-7 text-base font-semibold shadow-lg">
                <a href="#contact">지금 바로 농업 상담 신청하기</a>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-14 border-primary-foreground/40 bg-transparent px-7 text-base font-semibold text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
                <a href="#services">서비스 살펴보기</a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="mx-auto max-w-6xl px-5 py-20 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent-foreground/80">Services</p>
          <h2 className="mt-2 text-3xl font-bold md:text-4xl">현장에서 바로 도움이 되는 컨설팅</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            오랜 현장 경험을 바탕으로, 농가의 상황에 꼭 맞는 해결책을 드립니다.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Tractor,
              title: "작물 재배 컨설팅",
              desc: "토양·기후 분석부터 품종 선정, 재배 일정 수립까지 작물별 맞춤 가이드를 제공합니다.",
            },
            {
              icon: Leaf,
              title: "병해충 진단 & 처방",
              desc: "현장 방문 또는 사진 상담으로 신속하게 병해충을 진단하고 친환경 처방을 안내합니다.",
            },
            {
              icon: Sprout,
              title: "스마트팜 도입 지원",
              desc: "ICT 설비 선택, 지원 사업 연계, 운영 교육까지 스마트팜 전환을 단계별로 도와드립니다.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <Card key={title} className="group border-border/70 p-7 transition hover:-translate-y-1 hover:border-accent hover:shadow-[var(--shadow-soft)]">
              <div className="grid h-14 w-14 place-items-center rounded-xl bg-secondary text-primary transition group-hover:bg-accent group-hover:text-accent-foreground">
                <Icon className="h-7 w-7" aria-hidden />
              </div>
              <h3 className="mt-5 text-xl font-bold">{title}</h3>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">{desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="bg-secondary/60 py-20 md:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold md:text-4xl">숫자로 보는 컨설팅 성과</h2>
            <p className="mt-4 text-lg text-muted-foreground">천안 지역 농가와 함께 이뤄낸 결과입니다.</p>
          </div>

          <dl className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Users, value: "1,200+", label: "누적 상담 농가" },
              { icon: TrendingUp, value: "32%", label: "평균 수확량 증대" },
              { icon: Award, value: "30년", label: "현장 컨설팅 경력" },
              { icon: Sprout, value: "85건", label: "스마트팜 도입 지원" },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="rounded-2xl bg-background p-7 text-center shadow-sm ring-1 ring-border/60">
                <Icon className="mx-auto h-8 w-8 text-accent" aria-hidden />
                <dt className="sr-only">{label}</dt>
                <dd className="mt-3 font-display text-4xl font-bold text-primary">{value}</dd>
                <p className="mt-2 text-base text-muted-foreground">{label}</p>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="mx-auto max-w-6xl px-5 py-20 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent-foreground/80">Voices</p>
          <h2 className="mt-2 text-3xl font-bold md:text-4xl">현장의 목소리</h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            {
              quote: "병해충 때문에 한 해 농사를 망칠 뻔 했는데, 홍 선생님 덕분에 빠르게 대처할 수 있었습니다. 정말 든든합니다.",
              name: "김영수",
              role: "성환읍 사과 농가",
            },
            {
              quote: "스마트팜이 어렵게만 느껴졌는데, 단계마다 직접 찾아오셔서 설명해 주시니 안심하고 도입할 수 있었어요.",
              name: "박정희",
              role: "직산읍 토마토 농가",
            },
            {
              quote: "토양 분석부터 품종 추천까지 꼼꼼하게 봐주셔서, 수확량이 작년 대비 눈에 띄게 늘었습니다.",
              name: "이순자",
              role: "병천면 벼 농가",
            },
          ].map((t) => (
            <Card key={t.name} className="border-border/70 bg-cream/60 p-7">
              <p className="text-lg leading-relaxed text-foreground">“{t.quote}”</p>
              <div className="mt-6 border-t border-border/70 pt-4">
                <p className="font-semibold text-primary">{t.name}</p>
                <p className="text-sm text-muted-foreground">{t.role}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="bg-secondary/60 py-20 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="text-3xl font-bold md:text-4xl">상담 신청하기</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              아래 양식을 작성해 주시면, 영업일 기준 1~2일 이내에 연락드립니다.
              전화 상담도 환영합니다.
            </p>

            <ul className="mt-8 space-y-4 text-base">
              <li className="flex items-start gap-3">
                <Phone className="mt-1 h-5 w-5 shrink-0 text-accent" aria-hidden />
                <div>
                  <p className="font-semibold">041-521-5000</p>
                  <p className="text-muted-foreground">평일 09:00 ~ 18:00</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-1 h-5 w-5 shrink-0 text-accent" aria-hidden />
                <p>hong.gildong@cheonan.go.kr</p>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-accent" aria-hidden />
                <p>충청남도 천안시 동남구 풍세면 풍세로 706<br />천안시농업기술센터</p>
              </li>
            </ul>
          </div>

          <Card className="border-border/70 p-7 md:p-9">
            <form className="grid gap-5" onSubmit={(e) => e.preventDefault()}>
              <div className="grid gap-2">
                <Label htmlFor="name" className="text-base">이름</Label>
                <Input id="name" required placeholder="홍길동" className="h-12 text-base" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone" className="text-base">연락처</Label>
                <Input id="phone" type="tel" required placeholder="010-0000-0000" className="h-12 text-base" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="topic" className="text-base">상담 분야</Label>
                <Input id="topic" placeholder="예) 사과 병해충, 스마트팜 도입" className="h-12 text-base" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="message" className="text-base">상담 내용</Label>
                <Textarea id="message" rows={5} placeholder="현재 농가 상황이나 궁금한 점을 자유롭게 적어 주세요." className="text-base" />
              </div>
              <Button type="submit" size="lg" className="h-14 text-base font-semibold">
                상담 신청 보내기
              </Button>
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" aria-hidden />
                영업일 기준 1~2일 내 회신드립니다.
              </p>
            </form>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 font-display text-lg font-bold">
              <Sprout className="h-6 w-6" aria-hidden />
              천안시농업기술센터
            </div>
            <p className="mt-3 text-sm leading-relaxed text-primary-foreground/80">
              농업인의 든든한 동반자, 현장 중심의 컨설팅으로 천안 농업의 미래를 함께 만들어 갑니다.
            </p>
          </div>
          <div className="text-sm leading-relaxed text-primary-foreground/85">
            <p className="font-semibold text-primary-foreground">주소</p>
            <p className="mt-2">충청남도 천안시 동남구 풍세면 풍세로 706<br />천안시농업기술센터</p>
          </div>
          <div className="text-sm leading-relaxed text-primary-foreground/85">
            <p className="font-semibold text-primary-foreground">문의</p>
            <p className="mt-2">대표전화 041-521-5000<br />이메일 hong.gildong@cheonan.go.kr<br />운영시간 평일 09:00 ~ 18:00</p>
          </div>
        </div>
        <div className="border-t border-primary-foreground/15">
          <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-primary-foreground/70">
            © {new Date().getFullYear()} 천안시농업기술센터 · 농업 모바일 컨설턴트 홍길동. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
