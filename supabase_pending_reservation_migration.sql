-- Apply once to an existing El Fuego database before deploying the pending-request app.
-- Fresh databases created from supabase_setup.sql already include these changes.

ALTER TABLE public.reservations
  ALTER COLUMN statut SET DEFAULT 'EN_ATTENTE';

DO $$
DECLARE
  constraint_row RECORD;
BEGIN
  FOR constraint_row IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.reservations'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%statut%'
  LOOP
    EXECUTE format(
      'ALTER TABLE public.reservations DROP CONSTRAINT %I',
      constraint_row.conname
    );
  END LOOP;
END;
$$;

ALTER TABLE public.reservations
  ADD CONSTRAINT reservations_statut_check
  CHECK (statut IN ('EN_ATTENTE', 'CONFIRME', 'ANNULE', 'HONORE', 'NO_SHOW'));

DROP POLICY IF EXISTS "Création publique de réservations" ON public.reservations;
CREATE POLICY "Création publique de réservations"
ON public.reservations FOR INSERT
TO anon, authenticated
WITH CHECK (
  statut = 'EN_ATTENTE'
  AND personnes BETWEEN 1 AND 30
  AND (demandes_speciales IS NULL OR char_length(demandes_speciales) <= 1000)
);

CREATE OR REPLACE FUNCTION public.cancel_reservation_by_reference(p_reference TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_ref TEXT;
BEGIN
  v_ref := upper(trim(COALESCE(p_reference, '')));
  IF char_length(v_ref) < 8 THEN
    RETURN false;
  END IF;

  UPDATE public.reservations
  SET statut = 'ANNULE'
  WHERE reference = v_ref
    AND statut IN ('EN_ATTENTE', 'CONFIRME');

  RETURN FOUND;
END;
$$;

REVOKE ALL ON FUNCTION public.cancel_reservation_by_reference(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cancel_reservation_by_reference(TEXT) TO anon, authenticated;
