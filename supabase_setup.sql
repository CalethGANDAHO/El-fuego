-- ==============================================================================
-- 🔥 EL FUEGO & EXOTI’K — STRUCTURE SUPABASE POSTGRESQL + STORAGE + SÉCURITÉ RLS DURCIE
-- ==============================================================================
-- Exécutez ce script dans : Supabase Dashboard > SQL Editor > New query

-- ==============================================================================
-- 0. SCHÉMA PRIVÉ POUR LA GESTION DES ADMINISTRATEURS (non exposé via Data API)
-- ==============================================================================
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE TABLE IF NOT EXISTS private.admin_users (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Fonction de vérification admin (SECURITY DEFINER dans schéma privé, sans auth.role() déprécié)
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT (
    (SELECT auth.uid()) IS NOT NULL
    AND COALESCE(((SELECT auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
    AND (
      ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
      OR EXISTS (
        SELECT 1
        FROM private.admin_users
        WHERE user_id = (SELECT auth.uid())
      )
    )
  );
$$;

REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated;

-- ==============================================================================
-- 1. TABLES PUBLIQUES
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference VARCHAR(50) UNIQUE NOT NULL,
    date DATE NOT NULL,
    heure VARCHAR(10) NOT NULL,
    personnes INT NOT NULL CHECK (personnes >= 1 AND personnes <= 30),
    zone_id VARCHAR(50) DEFAULT 'terrasse',
    occasion VARCHAR(100) DEFAULT 'Dîner standard',
    demandes_speciales TEXT CHECK (demandes_speciales IS NULL OR char_length(demandes_speciales) <= 1000),
    nom VARCHAR(150) NOT NULL,
    telephone VARCHAR(50) NOT NULL,
    email VARCHAR(150),
    statut VARCHAR(20) DEFAULT 'EN_ATTENTE' CHECK (statut IN ('EN_ATTENTE', 'CONFIRME', 'ANNULE', 'HONORE', 'NO_SHOW')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.blocked_dates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE UNIQUE NOT NULL,
    motif VARCHAR(255) DEFAULT 'Privatisation de l''établissement',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.site_settings (
    id TEXT PRIMARY KEY DEFAULT 'main',
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.menu_items (
    id TEXT PRIMARY KEY,
    category VARCHAR(50) NOT NULL DEFAULT 'grill',
    name VARCHAR(200) NOT NULL,
    description TEXT DEFAULT '',
    price VARCHAR(80) DEFAULT '',
    badge VARCHAR(60) DEFAULT '',
    image TEXT DEFAULT '',
    available BOOLEAN NOT NULL DEFAULT true,
    show_in_menu BOOLEAN NOT NULL DEFAULT true,
    show_in_order BOOLEAN NOT NULL DEFAULT true,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour recherche rapide
CREATE INDEX IF NOT EXISTS idx_reservations_ref ON public.reservations(reference);
CREATE INDEX IF NOT EXISTS idx_reservations_date ON public.reservations(date);
CREATE INDEX IF NOT EXISTS idx_reservations_phone ON public.reservations(telephone);
CREATE INDEX IF NOT EXISTS idx_menu_items_order ON public.menu_items(sort_order);

-- ==============================================================================
-- 2. PRIVILÈGES MINIMAUX (PRINCIPE DU MOINDRE PRIVILÈGE)
-- ==============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;

REVOKE ALL ON public.reservations FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.blocked_dates FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.site_settings FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.menu_items FROM PUBLIC, anon, authenticated;

-- Lecture publique uniquement sur les tables non sensibles
GRANT SELECT ON public.blocked_dates, public.site_settings, public.menu_items TO anon, authenticated;
-- Création de réservation publique (sans SELECT/UPDATE/DELETE direct pour anon)
GRANT INSERT ON public.reservations TO anon, authenticated;
-- Gestion complète réservée aux comptes authentifiés (filtrée ensuite par RLS private.is_admin())
GRANT SELECT, UPDATE, DELETE ON public.reservations TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.blocked_dates, public.site_settings, public.menu_items TO authenticated;

-- ==============================================================================
-- 3. SÉCURITÉ ROW LEVEL SECURITY (RLS)
-- ==============================================================================
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;

-- Nettoyage des anciennes policies éventuelles
DROP POLICY IF EXISTS "Lecture publique pour vérification des réservations" ON public.reservations;
DROP POLICY IF EXISTS "Création publique de réservations" ON public.reservations;
DROP POLICY IF EXISTS "Mise à jour et annulation" ON public.reservations;
DROP POLICY IF EXISTS "Suppression réservations par gérant" ON public.reservations;
DROP POLICY IF EXISTS "Lecture réservations par gérant" ON public.reservations;
DROP POLICY IF EXISTS "Modification réservations par gérant" ON public.reservations;

-- Réservations : AUCUN accès SELECT/UPDATE/DELETE direct pour anon (zéro fuite de données personnelles)
CREATE POLICY "Lecture réservations par gérant"
ON public.reservations FOR SELECT
TO authenticated
USING ((SELECT private.is_admin()));

CREATE POLICY "Création publique de réservations"
ON public.reservations FOR INSERT
TO anon, authenticated
WITH CHECK (
    statut = 'EN_ATTENTE'
    AND personnes BETWEEN 1 AND 30
    AND (demandes_speciales IS NULL OR char_length(demandes_speciales) <= 1000)
);

CREATE POLICY "Modification réservations par gérant"
ON public.reservations FOR UPDATE
TO authenticated
USING ((SELECT private.is_admin()))
WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Suppression réservations par gérant"
ON public.reservations FOR DELETE
TO authenticated
USING ((SELECT private.is_admin()));

-- Dates bloquées : lecture publique, écriture gérant uniquement
DROP POLICY IF EXISTS "Lecture dates bloquées" ON public.blocked_dates;
DROP POLICY IF EXISTS "Gestion dates bloquées par gérant" ON public.blocked_dates;
DROP POLICY IF EXISTS "Insertion dates bloquées par gérant" ON public.blocked_dates;
DROP POLICY IF EXISTS "Modification dates bloquées par gérant" ON public.blocked_dates;
DROP POLICY IF EXISTS "Suppression dates bloquées par gérant" ON public.blocked_dates;

CREATE POLICY "Lecture dates bloquées"
ON public.blocked_dates FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Insertion dates bloquées par gérant"
ON public.blocked_dates FOR INSERT
TO authenticated
WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Modification dates bloquées par gérant"
ON public.blocked_dates FOR UPDATE
TO authenticated
USING ((SELECT private.is_admin()))
WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Suppression dates bloquées par gérant"
ON public.blocked_dates FOR DELETE
TO authenticated
USING ((SELECT private.is_admin()));

-- Réglages du site : lecture publique, écriture gérant uniquement
DROP POLICY IF EXISTS "Lecture publique réglages site" ON public.site_settings;
DROP POLICY IF EXISTS "Modification réglages site par gérant" ON public.site_settings;
DROP POLICY IF EXISTS "Insertion réglages site par gérant" ON public.site_settings;
DROP POLICY IF EXISTS "Mise à jour réglages site par gérant" ON public.site_settings;
DROP POLICY IF EXISTS "Suppression réglages site par gérant" ON public.site_settings;

CREATE POLICY "Lecture publique réglages site"
ON public.site_settings FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Insertion réglages site par gérant"
ON public.site_settings FOR INSERT
TO authenticated
WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Mise à jour réglages site par gérant"
ON public.site_settings FOR UPDATE
TO authenticated
USING ((SELECT private.is_admin()))
WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Suppression réglages site par gérant"
ON public.site_settings FOR DELETE
TO authenticated
USING ((SELECT private.is_admin()));

-- Menu : lecture publique, écriture gérant uniquement
DROP POLICY IF EXISTS "Lecture publique menu" ON public.menu_items;
DROP POLICY IF EXISTS "Gestion menu par gérant" ON public.menu_items;
DROP POLICY IF EXISTS "Insertion menu par gérant" ON public.menu_items;
DROP POLICY IF EXISTS "Modification menu par gérant" ON public.menu_items;
DROP POLICY IF EXISTS "Suppression menu par gérant" ON public.menu_items;

CREATE POLICY "Lecture publique menu"
ON public.menu_items FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Insertion menu par gérant"
ON public.menu_items FOR INSERT
TO authenticated
WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Modification menu par gérant"
ON public.menu_items FOR UPDATE
TO authenticated
USING ((SELECT private.is_admin()))
WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Suppression menu par gérant"
ON public.menu_items FOR DELETE
TO authenticated
USING ((SELECT private.is_admin()));

-- ==============================================================================
-- 4. FONCTIONS RPC SÉCURISÉES POUR LES CLIENTS (Vérification & Annulation par référence)
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.get_reservation_by_reference(p_reference TEXT)
RETURNS TABLE (
    reference VARCHAR(50),
    nom VARCHAR(150),
    date DATE,
    heure VARCHAR(10),
    personnes INT,
    statut VARCHAR(20)
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_ref TEXT;
BEGIN
  v_ref := upper(trim(COALESCE(p_reference, '')));
  IF char_length(v_ref) < 8 THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT r.reference, r.nom, r.date, r.heure, r.personnes, r.statut
  FROM public.reservations AS r
  WHERE r.reference = v_ref
  LIMIT 1;
END;
$$;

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

REVOKE ALL ON FUNCTION public.get_reservation_by_reference(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.cancel_reservation_by_reference(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_reservation_by_reference(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cancel_reservation_by_reference(TEXT) TO anon, authenticated;

-- ==============================================================================
-- 5. STOCKAGE D'IMAGES SÉCURISÉ (SUPABASE STORAGE — Images 5 Mo max uniquement)
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'restaurant-media',
    'restaurant-media',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Lecture publique images restaurant" ON storage.objects;
CREATE POLICY "Lecture publique images restaurant"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'restaurant-media');

DROP POLICY IF EXISTS "Upload images par gérant connecté" ON storage.objects;
CREATE POLICY "Upload images par gérant connecté"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'restaurant-media' AND (SELECT private.is_admin()));

DROP POLICY IF EXISTS "Mise à jour images par gérant connecté" ON storage.objects;
CREATE POLICY "Mise à jour images par gérant connecté"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'restaurant-media' AND (SELECT private.is_admin()))
WITH CHECK (bucket_id = 'restaurant-media' AND (SELECT private.is_admin()));

DROP POLICY IF EXISTS "Suppression images par gérant connecté" ON storage.objects;
CREATE POLICY "Suppression images par gérant connecté"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'restaurant-media' AND (SELECT private.is_admin()));

-- ==============================================================================
-- 6. AUTORISER LE COMPTE GÉRANT (à exécuter après avoir créé l'utilisateur dans Auth)
-- ==============================================================================
-- Remplacez 'gerant@elfuego-cotonou.com' par l'e-mail exact de votre gérant :
-- INSERT INTO private.admin_users (user_id, email)
-- SELECT id, email FROM auth.users WHERE email = 'gerant@elfuego-cotonou.com'
-- ON CONFLICT (user_id) DO NOTHING;
