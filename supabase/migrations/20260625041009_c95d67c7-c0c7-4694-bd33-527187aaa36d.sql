
-- 1) Revoke EXECUTE on has_role from anon (only signed-in users need it)
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM anon, PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;

-- 2) Tighten consultation_requests WITH CHECK: phone format + crop trim + simple anti-spam
DROP POLICY IF EXISTS "Anyone can submit a consultation" ON public.consultation_requests;
CREATE POLICY "Anyone can submit a consultation"
ON public.consultation_requests
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(btrim(name)) BETWEEN 1 AND 100
  AND length(btrim(phone)) BETWEEN 9 AND 20
  AND phone ~ '^[0-9+()\- ]+$'
  AND (crop IS NULL OR length(crop) <= 100)
  AND (message IS NULL OR length(message) <= 2000)
);

-- 3) Rate limiting: max 3 submissions per phone per hour (DB-enforced)
CREATE OR REPLACE FUNCTION public.consultation_rate_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE recent_count int;
BEGIN
  SELECT count(*) INTO recent_count
  FROM public.consultation_requests
  WHERE phone = NEW.phone
    AND created_at > now() - interval '1 hour';
  IF recent_count >= 3 THEN
    RAISE EXCEPTION '잠시 후 다시 시도해 주세요. 동일 번호로 시간당 3건까지만 신청할 수 있습니다.'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.consultation_rate_limit() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_consultation_rate_limit ON public.consultation_requests;
CREATE TRIGGER trg_consultation_rate_limit
BEFORE INSERT ON public.consultation_requests
FOR EACH ROW EXECUTE FUNCTION public.consultation_rate_limit();

-- 4) Lock down touch_updated_at execution
REVOKE EXECUTE ON FUNCTION public.touch_updated_at() FROM PUBLIC, anon, authenticated;
