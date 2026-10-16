-- ==============================================================================
-- Migration: 01_add_automation_fields.sql
-- Description: Adds Browserbase session tracking, platform identification,
--              missing fields metadata, and platform schema caching table.
-- ==============================================================================

-- 1. Add automation columns to `applications` table if they do not exist
ALTER TABLE public.applications 
  ADD COLUMN IF NOT EXISTS browserbase_session_id TEXT,
  ADD COLUMN IF NOT EXISTS platform TEXT,
  ADD COLUMN IF NOT EXISTS missing_fields JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS field_mapping_used JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS error_message TEXT;

-- 2. Update check constraints to allow 'auto' apply method and full lifecycle statuses
ALTER TABLE public.applications DROP CONSTRAINT IF EXISTS applications_apply_method_check;
ALTER TABLE public.applications ADD CONSTRAINT applications_apply_method_check 
  CHECK (apply_method IN ('manual', 'auto', 'auto_easy_apply', 'auto_external'));

ALTER TABLE public.applications DROP CONSTRAINT IF EXISTS applications_status_check;
ALTER TABLE public.applications ADD CONSTRAINT applications_status_check 
  CHECK (status IN ('in_queue', 'scanning', 'missing_info', 'filling', 'applied', 'needs_review', 'failed', 'saved', 'auto_applying', 'in_review', 'interview', 'rejected'));

-- 3. Create `platform_schemas` table for caching ATS form structures
CREATE TABLE IF NOT EXISTS public.platform_schemas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL,
  company TEXT,
  job_url_pattern TEXT,
  detected_fields_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  required_fields TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. RLS policy for platform_schemas
ALTER TABLE public.platform_schemas ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'platform_schemas' AND policyname = 'Enable read access for authenticated users'
  ) THEN
    CREATE POLICY "Enable read access for authenticated users" 
      ON public.platform_schemas FOR SELECT 
      TO authenticated 
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'platform_schemas' AND policyname = 'Enable all access for service role'
  ) THEN
    CREATE POLICY "Enable all access for service role" 
      ON public.platform_schemas FOR ALL 
      TO service_role 
      USING (true);
  END IF;
END $$;
