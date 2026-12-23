CREATE TABLE public.wedding_rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_name text NOT NULL,
  guest_count integer NOT NULL,
  attending boolean NOT NULL,
  message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX wedding_rsvps_created_at_idx ON public.wedding_rsvps (created_at DESC);

GRANT INSERT ON public.wedding_rsvps TO anon, authenticated;
GRANT ALL ON public.wedding_rsvps TO service_role;

ALTER TABLE public.wedding_rsvps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Guests can submit their RSVP"
ON public.wedding_rsvps
FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(guest_name) BETWEEN 2 AND 100
  AND guest_count BETWEEN 1 AND 10
  AND (message IS NULL OR char_length(message) <= 1000)
);