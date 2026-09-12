-- Add enrollment_type to bootcamps: 'open' = auto-approve, 'approval' = admin must approve
ALTER TABLE public.bootcamps
  ADD COLUMN IF NOT EXISTS enrollment_type text NOT NULL DEFAULT 'approval'
  CHECK (enrollment_type IN ('open', 'approval'));
