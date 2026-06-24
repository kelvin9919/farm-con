import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "관리자 로그인 | 농업컨설팅" }] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: "/admin" });
    });
  }, [navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("로그인 되었습니다.");
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/admin` },
        });
        if (error) throw error;
        toast.success("계정이 생성되었습니다.");
      }
      navigate({ to: "/admin" });
    } catch (err: any) {
      toast.error(err.message ?? "오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-16 text-white">
      <div className="mx-auto max-w-md">
        <Link to="/" className="text-sm text-white/60 hover:text-white">← 홈으로</Link>
        <h1 className="mt-6 text-3xl font-bold">관리자 {mode === "login" ? "로그인" : "계정 생성"}</h1>
        <p className="mt-2 text-white/60">
          상담 신청과 사이트 콘텐츠를 관리하는 영역입니다.
        </p>
        <form onSubmit={onSubmit} className="mt-8 space-y-5 rounded-2xl border border-white/10 bg-white/5 p-6">
          <div>
            <Label htmlFor="email" className="text-white">이메일</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 h-12 bg-white text-zinc-900"
            />
          </div>
          <div>
            <Label htmlFor="password" className="text-white">비밀번호</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 h-12 bg-white text-zinc-900"
            />
          </div>
          <Button type="submit" disabled={loading} className="h-12 w-full text-base">
            {loading ? "처리 중..." : mode === "login" ? "로그인" : "계정 만들기"}
          </Button>
          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
            className="block w-full text-center text-sm text-white/60 hover:text-white"
          >
            {mode === "login" ? "처음이신가요? 계정 만들기" : "이미 계정이 있나요? 로그인"}
          </button>
        </form>
      </div>
    </main>
  );
}
