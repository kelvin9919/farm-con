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
  phone: z.string().trim().min(1).max(40),
  crop: z.string().trim().max(100).optional().nullable(),
  consult_type: z.enum(["visit", "center", "phone"]),
  message: z.string().trim().max(2000).optional().nullable(),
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
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });
