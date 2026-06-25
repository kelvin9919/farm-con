import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  return createClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
  );
}

export const getCmsContent = createServerFn({ method: "GET" }).handler(async () => {
  const sb = publicClient();
  const [services, stats, testimonials] = await Promise.all([
    sb.from("services").select("id,title,description,sort_order").order("sort_order"),
    sb.from("stats").select("id,label,value,sort_order").order("sort_order"),
    sb.from("testimonials").select("id,author,quote,sort_order").order("sort_order"),
  ]);
  return {
    services: services.data ?? [],
    stats: stats.data ?? [],
    testimonials: testimonials.data ?? [],
  };
});

const consultSchema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z
    .string()
    .trim()
    .min(9)
    .max(20)
    .regex(/^[0-9+()\-\s]+$/, "전화번호 형식이 올바르지 않습니다."),
  crop: z.string().trim().max(100).optional().nullable(),
  consult_type: z.enum(["visit", "center", "phone"]),
  message: z.string().trim().max(2000).optional().nullable(),
  // honeypot: must be empty (bots tend to fill every field)
  website: z.string().max(0).optional().nullable(),
});

export const submitConsultation = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => consultSchema.parse(data))
  .handler(async ({ data }) => {
    const sb = publicClient();
    const { error } = await sb.from("consultation_requests").insert({
      name: data.name,
      phone: data.phone,
      crop: data.crop || null,
      consult_type: data.consult_type,
      message: data.message || null,
    });
    if (error) {
      // Map DB rate-limit / check-violation to a user-friendly message,
      // and avoid leaking raw DB errors to the client.
      const msg = error.message || "";
      if (msg.includes("시간당") || (error as any).code === "23514") {
        throw new Error("잠시 후 다시 시도해 주세요. 동일 번호로 시간당 3건까지만 신청할 수 있습니다.");
      }
      throw new Error("상담 신청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
    return { ok: true as const };
  });
