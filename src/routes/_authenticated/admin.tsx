import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  getAdminStatus,
  claimFirstAdmin,
  listConsultations,
  updateConsultationStatus,
  updateConsultationNote,
  deleteConsultation,
  upsertCmsItem,
  deleteCmsItem,
} from "@/lib/admin.functions";
import { listVisits, createVisit, updateVisit, deleteVisit } from "@/lib/visits.functions";
import { getCmsContent } from "@/lib/cms.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Trash2, LogOut, Download, Search, StickyNote, Save, X, TrendingUp, Users, CheckCircle2, Clock, CalendarDays, MapPin, Phone, Plus, Pencil, RefreshCw } from "lucide-react";
import { getCheonanStats } from "@/lib/kosis.functions";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "관리자 | 농업컨설팅" }] }),
  component: AdminPage,
});

const STATUS_LABEL: Record<string, string> = {
  new: "신규", in_progress: "진행중", done: "완료",
};
const CONSULT_LABEL: Record<string, string> = {
  visit: "현장 방문", center: "센터 내방", phone: "전화 상담",
};

function AdminPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const statusFn = useServerFn(getAdminStatus);
  const claimFn = useServerFn(claimFirstAdmin);

  const status = useQuery({ queryKey: ["admin-status"], queryFn: () => statusFn() });
  const claim = useMutation({
    mutationFn: () => claimFn(),
    onSuccess: () => { toast.success("관리자 권한이 부여되었습니다."); qc.invalidateQueries(); },
    onError: (e: any) => toast.error(e.message),
  });

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  }

  if (status.isLoading) {
    return <div className="min-h-screen bg-zinc-950 p-10 text-white">불러오는 중...</div>;
  }

  if (!status.data?.isAdmin) {
    return (
      <main className="min-h-screen bg-zinc-950 px-4 py-16 text-white">
        <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-white/5 p-8">
          <h1 className="text-2xl font-bold">관리자 권한 없음</h1>
          {!status.data?.adminExists ? (
            <>
              <p className="mt-3 text-white/70">아직 관리자가 없습니다. 첫 관리자로 등록하시겠습니까?</p>
              <Button onClick={() => claim.mutate()} disabled={claim.isPending} className="mt-6 w-full h-12">
                {claim.isPending ? "처리 중..." : "첫 관리자로 등록"}
              </Button>
            </>
          ) : (
            <p className="mt-3 text-white/70">이 계정은 관리자 권한이 없습니다. 기존 관리자에게 권한 부여를 요청하세요.</p>
          )}
          <Button variant="outline" onClick={signOut} className="mt-3 w-full h-12 text-zinc-900">
            로그아웃
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between">
          <div>
            <Link to="/" className="text-sm text-zinc-500 hover:text-zinc-900">← 사이트로</Link>
            <h1 className="mt-2 text-3xl font-bold">관리자 대시보드</h1>
          </div>
          <Button variant="outline" onClick={signOut}>
            <LogOut className="mr-2 h-4 w-4" /> 로그아웃
          </Button>
        </header>

        <TodayPreview />

        <Tabs defaultValue="requests" className="mt-8">
          <TabsList>
            <TabsTrigger value="requests">상담 신청</TabsTrigger>
            <TabsTrigger value="visits">방문 일정</TabsTrigger>
            <TabsTrigger value="analytics">통계 분석</TabsTrigger>
            <TabsTrigger value="region">지역 통계</TabsTrigger>
            <TabsTrigger value="services">서비스</TabsTrigger>
            <TabsTrigger value="stats">통계</TabsTrigger>
            <TabsTrigger value="testimonials">후기</TabsTrigger>
          </TabsList>
          <TabsContent value="requests"><RequestsPanel /></TabsContent>
          <TabsContent value="visits"><VisitsPanel /></TabsContent>
          <TabsContent value="analytics"><AnalyticsPanel /></TabsContent>
          <TabsContent value="region"><RegionStatsPanel /></TabsContent>
          <TabsContent value="services"><CmsPanel table="services" fields={[{ k: "title", label: "제목" }, { k: "description", label: "설명", textarea: true }, { k: "sort_order", label: "순서", number: true }]} /></TabsContent>
          <TabsContent value="stats"><CmsPanel table="stats" fields={[{ k: "label", label: "라벨" }, { k: "value", label: "값" }, { k: "sort_order", label: "순서", number: true }]} /></TabsContent>
          <TabsContent value="testimonials"><CmsPanel table="testimonials" fields={[{ k: "author", label: "작성자" }, { k: "quote", label: "후기", textarea: true }, { k: "sort_order", label: "순서", number: true }]} /></TabsContent>
        </Tabs>

      </div>
    </main>
  );
}

function RequestsPanel() {
  const qc = useQueryClient();
  const listFn = useServerFn(listConsultations);
  const updFn = useServerFn(updateConsultationStatus);
  const noteFn = useServerFn(updateConsultationNote);
  const delFn = useServerFn(deleteConsultation);
  const q = useQuery({ queryKey: ["consultations"], queryFn: () => listFn() });

  const [filter, setFilter] = useState<"all" | "new" | "in_progress" | "done">("all");
  const [search, setSearch] = useState("");
  const [noteEditId, setNoteEditId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const upd = useMutation({
    mutationFn: (v: { id: string; status: "new" | "in_progress" | "done" }) => updFn({ data: v }),
    onSuccess: () => { toast.success("상태가 변경되었습니다."); qc.invalidateQueries({ queryKey: ["consultations"] }); },
    onError: (e: any) => toast.error(e.message),
  });
  const saveNote = useMutation({
    mutationFn: (v: { id: string; admin_note: string | null }) => noteFn({ data: v }),
    onSuccess: () => { toast.success("메모가 저장되었습니다."); setNoteEditId(null); qc.invalidateQueries({ queryKey: ["consultations"] }); },
    onError: (e: any) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: (id: string) => delFn({ data: { id } }),
    onSuccess: () => { toast.success("삭제되었습니다."); qc.invalidateQueries({ queryKey: ["consultations"] }); },
    onError: (e: any) => toast.error(e.message),
  });

  const rows = q.data ?? [];
  const counts = {
    all: rows.length,
    new: rows.filter((r: any) => r.status === "new").length,
    in_progress: rows.filter((r: any) => r.status === "in_progress").length,
    done: rows.filter((r: any) => r.status === "done").length,
  };
  const filtered = rows.filter((r: any) => {
    if (filter !== "all" && r.status !== filter) return false;
    if (search.trim()) {
      const s = search.trim().toLowerCase();
      return (
        r.name?.toLowerCase().includes(s) ||
        r.phone?.toLowerCase().includes(s) ||
        (r.crop ?? "").toLowerCase().includes(s) ||
        (r.message ?? "").toLowerCase().includes(s)
      );
    }
    return true;
  });

  function exportCsv() {
    const header = ["접수일", "성함", "연락처", "작물", "상담유형", "상태", "내용", "관리자메모"];
    const csv = [
      header.join(","),
      ...filtered.map((r: any) =>
        [
          new Date(r.created_at).toLocaleString("ko-KR"),
          r.name, r.phone, r.crop ?? "",
          CONSULT_LABEL[r.consult_type] ?? r.consult_type,
          STATUS_LABEL[r.status] ?? r.status,
          (r.message ?? "").replace(/\n/g, " "),
          (r.admin_note ?? "").replace(/\n/g, " "),
        ].map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","),
      ),
    ].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `consultations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
  }

  if (q.isLoading) return <p className="mt-6">불러오는 중...</p>;

  const filterChips: Array<{ key: typeof filter; label: string; tone: string }> = [
    { key: "all", label: "전체", tone: "bg-zinc-900 text-white" },
    { key: "new", label: "신규", tone: "bg-emerald-600 text-white" },
    { key: "in_progress", label: "진행중", tone: "bg-amber-500 text-white" },
    { key: "done", label: "완료", tone: "bg-zinc-400 text-white" },
  ];

  return (
    <div className="mt-6 space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {filterChips.map((c) => (
          <button
            key={c.key}
            onClick={() => setFilter(c.key)}
            className={`rounded-xl border p-4 text-left transition ${
              filter === c.key ? "border-zinc-900 shadow-sm" : "border-zinc-200 hover:border-zinc-400"
            }`}
          >
            <div className="text-xs text-zinc-500">{c.label}</div>
            <div className="mt-1 text-2xl font-bold">{counts[c.key]}</div>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="이름·연락처·작물·내용 검색"
            className="pl-9"
          />
        </div>
        <Button onClick={exportCsv} variant="outline" size="sm">
          <Download className="mr-2 h-4 w-4" /> CSV 내보내기 ({filtered.length})
        </Button>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-zinc-600">
            <tr>
              <th className="p-3">접수일</th>
              <th className="p-3">성함</th>
              <th className="p-3">연락처</th>
              <th className="p-3">작물</th>
              <th className="p-3">유형</th>
              <th className="p-3">내용 / 관리자 메모</th>
              <th className="p-3">상태</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="p-6 text-center text-zinc-400">신청 내역이 없습니다.</td></tr>
            )}
            {filtered.map((r: any) => {
              const editing = noteEditId === r.id;
              return (
                <tr key={r.id} className="border-t align-top">
                  <td className="p-3 whitespace-nowrap text-zinc-500">{new Date(r.created_at).toLocaleString("ko-KR")}</td>
                  <td className="p-3 font-medium">{r.name}</td>
                  <td className="p-3"><a href={`tel:${r.phone}`} className="text-emerald-700 hover:underline">{r.phone}</a></td>
                  <td className="p-3">{r.crop ?? "-"}</td>
                  <td className="p-3">{CONSULT_LABEL[r.consult_type]}</td>
                  <td className="p-3 max-w-sm">
                    <div className="whitespace-pre-wrap text-zinc-700">{r.message ?? "-"}</div>
                    {editing ? (
                      <div className="mt-2 space-y-2">
                        <Textarea
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          rows={3}
                          placeholder="관리자 메모 (담당자, 진행 상황 등)"
                        />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => saveNote.mutate({ id: r.id, admin_note: noteDraft.trim() || null })} disabled={saveNote.isPending}>
                            <Save className="mr-1 h-3 w-3" /> 저장
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setNoteEditId(null)}>
                            <X className="mr-1 h-3 w-3" /> 취소
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => { setNoteEditId(r.id); setNoteDraft(r.admin_note ?? ""); }}
                        className="mt-2 flex w-full items-start gap-1 rounded-md border border-dashed border-zinc-300 bg-amber-50/40 p-2 text-left text-xs text-zinc-600 hover:border-amber-400"
                      >
                        <StickyNote className="mt-0.5 h-3 w-3 shrink-0 text-amber-600" />
                        <span className="whitespace-pre-wrap">{r.admin_note || "메모 추가..."}</span>
                      </button>
                    )}
                  </td>
                  <td className="p-3">
                    <Select value={r.status} onValueChange={(v) => upd.mutate({ id: r.id, status: v as any })}>
                      <SelectTrigger className="h-9 w-28"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">신규</SelectItem>
                        <SelectItem value="in_progress">진행중</SelectItem>
                        <SelectItem value="done">완료</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="p-3">
                    <Button variant="ghost" size="icon" onClick={() => confirm("삭제하시겠습니까?") && del.mutate(r.id)}>
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AnalyticsPanel() {
  const listFn = useServerFn(listConsultations);
  const q = useQuery({ queryKey: ["consultations"], queryFn: () => listFn() });
  const rows: any[] = q.data ?? [];

  if (q.isLoading) return <p className="mt-6">불러오는 중...</p>;

  const total = rows.length;
  const newCount = rows.filter((r) => r.status === "new").length;
  const inProg = rows.filter((r) => r.status === "in_progress").length;
  const doneCount = rows.filter((r) => r.status === "done").length;

  // last 30 days
  const now = Date.now();
  const last30 = rows.filter((r) => now - new Date(r.created_at).getTime() < 30 * 86400000).length;

  // monthly trend (last 6 months)
  const months: { key: string; label: string; count: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    months.push({ key, label: `${d.getMonth() + 1}월`, count: 0 });
  }
  rows.forEach((r) => {
    const d = new Date(r.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const m = months.find((x) => x.key === key);
    if (m) m.count++;
  });

  // consult type distribution
  const typeMap: Record<string, number> = {};
  rows.forEach((r) => { typeMap[r.consult_type] = (typeMap[r.consult_type] ?? 0) + 1; });
  const typeData = Object.entries(typeMap).map(([k, v]) => ({ name: CONSULT_LABEL[k] ?? k, value: v }));

  // top crops
  const cropMap: Record<string, number> = {};
  rows.forEach((r) => { if (r.crop) cropMap[r.crop] = (cropMap[r.crop] ?? 0) + 1; });
  const cropData = Object.entries(cropMap).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, count]) => ({ name, count }));

  // status pie
  const statusData = [
    { name: "신규", value: newCount, color: "#10b981" },
    { name: "진행중", value: inProg, color: "#f59e0b" },
    { name: "완료", value: doneCount, color: "#a1a1aa" },
  ].filter((s) => s.value > 0);

  const completionRate = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  const kpis = [
    { label: "총 상담 신청", value: total, icon: Users, tone: "text-zinc-900" },
    { label: "최근 30일", value: last30, icon: TrendingUp, tone: "text-emerald-600" },
    { label: "처리 대기", value: newCount + inProg, icon: Clock, tone: "text-amber-600" },
    { label: "완료율", value: `${completionRate}%`, icon: CheckCircle2, tone: "text-zinc-600" },
  ];

  const PIE_COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

  return (
    <div className="mt-6 space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-xl border bg-white p-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-zinc-500">{k.label}</div>
              <k.icon className={`h-4 w-4 ${k.tone}`} />
            </div>
            <div className={`mt-2 text-2xl font-bold ${k.tone}`}>{k.value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-white p-5">
          <h3 className="text-sm font-semibold text-zinc-700">월별 상담 추이 (최근 6개월)</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={months}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
                <XAxis dataKey="label" stroke="#71717a" fontSize={12} />
                <YAxis stroke="#71717a" fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <h3 className="text-sm font-semibold text-zinc-700">처리 상태 분포</h3>
          <div className="mt-4 h-64">
            {statusData.length === 0 ? (
              <div className="grid h-full place-items-center text-sm text-zinc-400">데이터 없음</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={80} label>
                    {statusData.map((s, i) => <Cell key={i} fill={s.color} />)}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <h3 className="text-sm font-semibold text-zinc-700">상담 유형별</h3>
          <div className="mt-4 h-64">
            {typeData.length === 0 ? (
              <div className="grid h-full place-items-center text-sm text-zinc-400">데이터 없음</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={typeData} dataKey="value" nameKey="name" outerRadius={80} label>
                    {typeData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <h3 className="text-sm font-semibold text-zinc-700">작물별 상담 TOP 8</h3>
          <div className="mt-4 h-64">
            {cropData.length === 0 ? (
              <div className="grid h-full place-items-center text-sm text-zinc-400">데이터 없음</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cropData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
                  <XAxis dataKey="name" stroke="#71717a" fontSize={12} />
                  <YAxis stroke="#71717a" fontSize={12} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

type Field = { k: string; label: string; textarea?: boolean; number?: boolean };

function CmsPanel({ table, fields }: { table: "services" | "stats" | "testimonials"; fields: Field[] }) {
  const qc = useQueryClient();
  const cmsFn = useServerFn(getCmsContent);
  const upsertFn = useServerFn(upsertCmsItem);
  const delFn = useServerFn(deleteCmsItem);
  const q = useQuery({ queryKey: ["cms"], queryFn: () => cmsFn() });
  const items: any[] = (q.data as any)?.[table] ?? [];

  const [editing, setEditing] = useState<Record<string, any> | null>(null);

  const save = useMutation({
    mutationFn: (vals: Record<string, any>) => {
      const { id, ...rest } = vals;
      return upsertFn({ data: { table, id, values: rest } });
    },
    onSuccess: () => { toast.success("저장되었습니다."); setEditing(null); qc.invalidateQueries({ queryKey: ["cms"] }); },
    onError: (e: any) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: (id: string) => delFn({ data: { table, id } }),
    onSuccess: () => { toast.success("삭제되었습니다."); qc.invalidateQueries({ queryKey: ["cms"] }); },
    onError: (e: any) => toast.error(e.message),
  });

  function emptyItem() {
    const o: Record<string, any> = {};
    fields.forEach((f) => (o[f.k] = f.number ? 0 : ""));
    return o;
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setEditing(emptyItem())}>+ 새 항목</Button>
      </div>
      <div className="grid gap-3">
        {items.map((it) => (
          <div key={it.id} className="rounded-xl border bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                {fields.map((f) => (
                  <div key={f.k} className="text-sm">
                    <span className="text-zinc-400">{f.label}: </span>
                    <span className="text-zinc-800">{String(it[f.k] ?? "")}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setEditing(it)}>편집</Button>
                <Button variant="ghost" size="icon" onClick={() => confirm("삭제하시겠습니까?") && del.mutate(it.id)}>
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={() => setEditing(null)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold">{editing.id ? "편집" : "새 항목"}</h3>
            <div className="mt-4 space-y-4">
              {fields.map((f) => (
                <div key={f.k}>
                  <Label>{f.label}</Label>
                  {f.textarea ? (
                    <Textarea
                      value={editing[f.k] ?? ""}
                      onChange={(e) => setEditing({ ...editing, [f.k]: e.target.value })}
                      className="mt-2"
                      rows={4}
                    />
                  ) : (
                    <Input
                      type={f.number ? "number" : "text"}
                      value={editing[f.k] ?? ""}
                      onChange={(e) => setEditing({ ...editing, [f.k]: f.number ? Number(e.target.value) : e.target.value })}
                      className="mt-2"
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditing(null)}>취소</Button>
              <Button onClick={() => save.mutate(editing)} disabled={save.isPending}>저장</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============ Visits / Today Preview ============

const VISIT_STATUS_LABEL: Record<string, string> = {
  scheduled: "예정", completed: "완료", cancelled: "취소",
};
const VISIT_STATUS_TONE: Record<string, string> = {
  scheduled: "bg-emerald-100 text-emerald-700",
  completed: "bg-zinc-100 text-zinc-600",
  cancelled: "bg-red-100 text-red-700",
};

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function fromLocalInput(v: string) {
  return new Date(v).toISOString();
}
function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
}
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("ko-KR", { month: "short", day: "numeric", weekday: "short" });
}
function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function TodayPreview() {
  const listFn = useServerFn(listVisits);
  const q = useQuery({ queryKey: ["visits"], queryFn: () => listFn() });
  const today = new Date();
  const todays = (q.data ?? [])
    .filter((v: any) => v.status !== "cancelled" && isSameDay(new Date(v.scheduled_at), today))
    .sort((a: any, b: any) => +new Date(a.scheduled_at) - +new Date(b.scheduled_at));

  return (
    <section className="mt-6 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-emerald-700" />
          <h2 className="text-base font-bold text-zinc-900">오늘의 방문 일정</h2>
          <span className="text-xs text-zinc-500">
            {today.toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "long" })}
          </span>
        </div>
        <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-medium text-white">
          {todays.length}건
        </span>
      </div>
      {todays.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">오늘 예정된 방문이 없습니다.</p>
      ) : (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {todays.map((v: any) => (
            <li key={v.id} className="rounded-xl border bg-white p-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-emerald-700">{fmtTime(v.scheduled_at)}</span>
                <span className="text-xs text-zinc-400">{v.duration_minutes}분</span>
              </div>
              <div className="mt-1 font-medium">{v.farmer_name}{v.crop ? ` · ${v.crop}` : ""}</div>
              {v.location && <div className="mt-0.5 flex items-center gap-1 text-xs text-zinc-500"><MapPin className="h-3 w-3" />{v.location}</div>}
              {v.phone && <a href={`tel:${v.phone}`} className="mt-0.5 flex items-center gap-1 text-xs text-emerald-700 hover:underline"><Phone className="h-3 w-3" />{v.phone}</a>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function VisitsPanel() {
  const qc = useQueryClient();
  const listFn = useServerFn(listVisits);
  const createFn = useServerFn(createVisit);
  const updateFn = useServerFn(updateVisit);
  const deleteFn = useServerFn(deleteVisit);
  const q = useQuery({ queryKey: ["visits"], queryFn: () => listFn() });

  const [editing, setEditing] = useState<any | null>(null);
  const [search, setSearch] = useState("");
  const [scope, setScope] = useState<"upcoming" | "today" | "past" | "all">("upcoming");

  const invalidate = () => qc.invalidateQueries({ queryKey: ["visits"] });

  const save = useMutation({
    mutationFn: async (v: any) => {
      const payload: any = {
        farmer_name: v.farmer_name,
        phone: v.phone || null,
        location: v.location || null,
        crop: v.crop || null,
        scheduled_at: v.scheduled_at,
        duration_minutes: Number(v.duration_minutes) || 60,
        note: v.note || null,
        status: v.status || "scheduled",
      };
      if (v.id) return updateFn({ data: { id: v.id, values: payload } });
      return createFn({ data: payload });
    },
    onSuccess: () => { toast.success("일정이 저장되었습니다."); setEditing(null); invalidate(); },
    onError: (e: any) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { id } }),
    onSuccess: () => { toast.success("삭제되었습니다."); invalidate(); },
    onError: (e: any) => toast.error(e.message),
  });
  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "scheduled" | "completed" | "cancelled" }) =>
      updateFn({ data: { id, values: { status } } }),
    onSuccess: () => { toast.success("상태가 변경되었습니다."); invalidate(); },
    onError: (e: any) => toast.error(e.message),
  });

  if (q.isLoading) return <p className="mt-6">불러오는 중...</p>;

  const now = new Date();
  const all: any[] = q.data ?? [];
  const filtered = all.filter((v) => {
    const d = new Date(v.scheduled_at);
    if (scope === "today" && !isSameDay(d, now)) return false;
    if (scope === "upcoming" && d.getTime() < now.getTime() - 3600_000) return false;
    if (scope === "past" && d.getTime() >= now.setHours(0, 0, 0, 0)) return false;
    if (search.trim()) {
      const s = search.trim().toLowerCase();
      return [v.farmer_name, v.phone, v.crop, v.location, v.note]
        .some((x) => (x ?? "").toLowerCase().includes(s));
    }
    return true;
  });

  // group by date
  const groups: Record<string, any[]> = {};
  filtered.forEach((v) => {
    const key = new Date(v.scheduled_at).toDateString();
    (groups[key] ??= []).push(v);
  });
  const sortedKeys = Object.keys(groups).sort(
    (a, b) => +new Date(a) - +new Date(b),
  );

  const scopes: Array<{ k: typeof scope; label: string }> = [
    { k: "today", label: "오늘" },
    { k: "upcoming", label: "다가오는" },
    { k: "past", label: "지난 일정" },
    { k: "all", label: "전체" },
  ];

  function newDraft() {
    const d = new Date();
    d.setMinutes(0, 0, 0);
    d.setHours(d.getHours() + 1);
    return {
      farmer_name: "", phone: "", location: "", crop: "",
      scheduled_at: d.toISOString(), duration_minutes: 60,
      note: "", status: "scheduled",
    };
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {scopes.map((s) => (
            <button
              key={s.k}
              onClick={() => setScope(s.k)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                scope === s.k ? "bg-zinc-900 text-white" : "bg-white text-zinc-600 border border-zinc-200 hover:border-zinc-400"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="농가·연락처·장소 검색" className="h-9 w-56 pl-9" />
          </div>
          <Button onClick={() => setEditing(newDraft())} size="sm">
            <Plus className="mr-1 h-4 w-4" /> 일정 추가
          </Button>
        </div>
      </div>

      {sortedKeys.length === 0 && (
        <div className="rounded-xl border bg-white p-10 text-center text-sm text-zinc-400">
          표시할 일정이 없습니다.
        </div>
      )}

      <div className="space-y-4">
        {sortedKeys.map((key) => {
          const d = new Date(key);
          const isToday = isSameDay(d, new Date());
          return (
            <div key={key} className="rounded-xl border bg-white">
              <div className={`flex items-center justify-between rounded-t-xl px-4 py-2 ${isToday ? "bg-emerald-50" : "bg-zinc-50"}`}>
                <span className="text-sm font-semibold text-zinc-700">{fmtDate(d.toISOString())}{isToday && <span className="ml-2 rounded bg-emerald-600 px-2 py-0.5 text-xs text-white">오늘</span>}</span>
                <span className="text-xs text-zinc-500">{groups[key].length}건</span>
              </div>
              <ul className="divide-y">
                {groups[key]
                  .sort((a, b) => +new Date(a.scheduled_at) - +new Date(b.scheduled_at))
                  .map((v: any) => (
                    <li key={v.id} className="grid gap-3 p-4 sm:grid-cols-[100px_1fr_auto] sm:items-center">
                      <div>
                        <div className="text-lg font-bold text-emerald-700">{fmtTime(v.scheduled_at)}</div>
                        <div className="text-xs text-zinc-400">{v.duration_minutes}분</div>
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold">{v.farmer_name}</span>
                          {v.crop && <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600">{v.crop}</span>}
                          <span className={`rounded px-2 py-0.5 text-xs ${VISIT_STATUS_TONE[v.status]}`}>{VISIT_STATUS_LABEL[v.status]}</span>
                        </div>
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-zinc-500">
                          {v.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{v.location}</span>}
                          {v.phone && <a href={`tel:${v.phone}`} className="flex items-center gap-1 text-emerald-700 hover:underline"><Phone className="h-3 w-3" />{v.phone}</a>}
                        </div>
                        {v.note && <p className="mt-1 whitespace-pre-wrap text-xs text-zinc-600">{v.note}</p>}
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        <Select value={v.status} onValueChange={(s) => setStatus.mutate({ id: v.id, status: s as any })}>
                          <SelectTrigger className="h-8 w-24 text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="scheduled">예정</SelectItem>
                            <SelectItem value="completed">완료</SelectItem>
                            <SelectItem value="cancelled">취소</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button size="icon" variant="ghost" onClick={() => setEditing({ ...v })}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => confirm("삭제하시겠습니까?") && del.mutate(v.id)}>
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </li>
                  ))}
              </ul>
            </div>
          );
        })}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={() => setEditing(null)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold">{editing.id ? "방문 일정 편집" : "새 방문 일정"}</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label>농가/농민 이름 *</Label>
                <Input className="mt-1" value={editing.farmer_name} onChange={(e) => setEditing({ ...editing, farmer_name: e.target.value })} />
              </div>
              <div>
                <Label>연락처</Label>
                <Input className="mt-1" value={editing.phone ?? ""} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
              </div>
              <div>
                <Label>작물</Label>
                <Input className="mt-1" value={editing.crop ?? ""} onChange={(e) => setEditing({ ...editing, crop: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <Label>방문 장소</Label>
                <Input className="mt-1" value={editing.location ?? ""} onChange={(e) => setEditing({ ...editing, location: e.target.value })} placeholder="예: 성환읍 매주리 123" />
              </div>
              <div>
                <Label>방문 일시 *</Label>
                <Input type="datetime-local" className="mt-1"
                  value={toLocalInput(editing.scheduled_at)}
                  onChange={(e) => setEditing({ ...editing, scheduled_at: fromLocalInput(e.target.value) })} />
              </div>
              <div>
                <Label>소요 시간 (분)</Label>
                <Input type="number" min={15} step={15} className="mt-1"
                  value={editing.duration_minutes}
                  onChange={(e) => setEditing({ ...editing, duration_minutes: Number(e.target.value) })} />
              </div>
              <div className="sm:col-span-2">
                <Label>상태</Label>
                <Select value={editing.status} onValueChange={(s) => setEditing({ ...editing, status: s })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">예정</SelectItem>
                    <SelectItem value="completed">완료</SelectItem>
                    <SelectItem value="cancelled">취소</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label>메모</Label>
                <Textarea className="mt-1" rows={3} value={editing.note ?? ""} onChange={(e) => setEditing({ ...editing, note: e.target.value })} placeholder="방문 목적, 준비물, 참고사항 등" />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditing(null)}>취소</Button>
              <Button onClick={() => {
                if (!editing.farmer_name?.trim()) { toast.error("농가 이름을 입력하세요."); return; }
                if (!editing.scheduled_at) { toast.error("방문 일시를 선택하세요."); return; }
                save.mutate(editing);
              }} disabled={save.isPending}>저장</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RegionStatsPanel() {
  const fn = useServerFn(getCheonanStats);
  const q = useQuery({ queryKey: ["kosis-admin"], queryFn: () => fn(), staleTime: 1000 * 60 * 30 });

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">천안시 지역 통계</h2>
          <p className="mt-1 text-sm text-white/60">통계청 KOSIS 공유서비스 · 농업 컨설팅 현장 참고용</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => q.refetch()} disabled={q.isFetching} className="text-zinc-900">
          <RefreshCw className={`mr-2 h-4 w-4 ${q.isFetching ? "animate-spin" : ""}`} /> 새로고침
        </Button>
      </div>

      {q.isLoading ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-xl bg-white/5" />)}
        </div>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {q.data?.items.map((s) => (
            <div key={s.key} className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
              <div className="flex items-center justify-between text-xs text-white/50">
                <span>{s.label}</span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${s.live ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-white/60"}`}>
                  {s.live ? "Live" : s.asOf}
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-2xl font-bold tabular-nums text-white">{s.value}</span>
                <span className="text-sm text-white/60">{s.unit}</span>
              </div>
              <div className="mt-3 border-t border-white/5 pt-2 text-[11px] text-white/40">{s.source}</div>
            </div>
          ))}
        </div>
      )}

      <p className="mt-6 text-xs text-white/40">
        {q.data?.note ?? ""} {q.data ? `· 최종 갱신 ${new Date(q.data.updatedAt).toLocaleString("ko-KR")}` : ""}
      </p>
    </div>
  );
}


