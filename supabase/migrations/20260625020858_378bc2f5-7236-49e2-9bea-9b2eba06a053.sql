
CREATE TYPE public.visit_status AS ENUM ('scheduled', 'completed', 'cancelled');

CREATE TABLE public.visit_schedules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  farmer_name TEXT NOT NULL,
  phone TEXT,
  location TEXT,
  crop TEXT,
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  note TEXT,
  status public.visit_status NOT NULL DEFAULT 'scheduled',
  consultation_id UUID REFERENCES public.consultation_requests(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.visit_schedules TO authenticated;
GRANT ALL ON public.visit_schedules TO service_role;

ALTER TABLE public.visit_schedules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view visit schedules"
ON public.visit_schedules FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert visit schedules"
ON public.visit_schedules FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update visit schedules"
ON public.visit_schedules FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete visit schedules"
ON public.visit_schedules FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER visit_schedules_touch
BEFORE UPDATE ON public.visit_schedules
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE INDEX visit_schedules_scheduled_at_idx ON public.visit_schedules (scheduled_at);
