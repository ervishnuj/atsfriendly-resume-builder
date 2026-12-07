CREATE TABLE public.community_shares (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
 platform text NOT NULL CHECK (platform IN ('linkedin','whatsapp','telegram','college','other')),
 permission text NOT NULL DEFAULT 'not_asked' CHECK (permission IN ('not_asked','pending','approved','declined')),
 destination text NOT NULL DEFAULT 'checker' CHECK (destination IN ('checker','format_guide','bullet_guide')),
 visits integer CHECK (visits >= 0),
 period_start date,
 period_end date,
 feedback text NOT NULL DEFAULT '' CHECK (char_length(feedback) <= 3000),
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (visits IS NULL OR (period_start IS NOT NULL AND period_end IS NOT NULL)),
 CHECK (period_end IS NULL OR period_start IS NULL OR period_end >= period_start)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.community_shares TO authenticated;
GRANT ALL ON public.community_shares TO service_role;
ALTER TABLE public.community_shares ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administrators manage their own community shares" ON public.community_shares FOR ALL TO authenticated USING (user_id = auth.uid() AND public.has_role(auth.uid(), 'admin')) WITH CHECK (user_id = auth.uid() AND public.has_role(auth.uid(), 'admin'));
CREATE INDEX community_shares_owner_idx ON public.community_shares(user_id, created_at DESC);