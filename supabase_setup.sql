-- ==============================================================================
-- 🔥 EL FUEGO & EXOTI’K — STRUCTURE SUPABASE POSTGRESQL + STORAGE + SÉCURITÉ RLS
-- ==============================================================================
-- Exécutez ce script une seule fois dans : Supabase Dashboard > SQL Editor > New query

-- 1. Table des réservations VIP
CREATE TABLE IF NOT EXISTS public.reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference VARCHAR(50) UNIQUE NOT NULL,
    date DATE NOT NULL,
    heure VARCHAR(10) NOT NULL,
    personnes INT NOT NULL CHECK (personnes >= 1 AND personnes <= 30),
    zone_id VARCHAR(50) DEFAULT 'terrasse',
    occasion VARCHAR(100) DEFAULT 'Dîner standard',
    demandes_speciales TEXT,
    nom VARCHAR(150) NOT NULL,
    telephone VARCHAR(50) NOT NULL,
    email VARCHAR(150),
    statut VARCHAR(20) DEFAULT 'CONFIRME' CHECK (statut IN ('CONFIRME', 'ANNULE', 'HONORE', 'NO_SHOW')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Table des dates bloquées / privatisations
CREATE TABLE IF NOT EXISTS public.blocked_dates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE UNIQUE NOT NULL,
    motif VARCHAR(255) DEFAULT 'Privatisation de l''établissement',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Table des réglages globaux du site (Textes d'accueil, Contacts/Mails, Horaires, Galerie, Options)
CREATE TABLE IF NOT EXISTS public.site_settings (
    id TEXT PRIMARY KEY DEFAULT 'main',
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Table du Menu (Plats, Boissons, Prix, Images, Disponibilité)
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
-- SÉCURITÉ ROW LEVEL SECURITY (RLS)
-- ==============================================================================
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;

-- Réservations : les visiteurs peuvent créer, consulter ou annuler ; le gérant authentifié peut tout gérer
DROP POLICY IF EXISTS "Lecture publique pour vérification des réservations" ON public.reservations;
CREATE POLICY "Lecture publique pour vérification des réservations"
ON public.reservations FOR SELECT USING (true);

DROP POLICY IF EXISTS "Création publique de réservations" ON public.reservations;
CREATE POLICY "Création publique de réservations"
ON public.reservations FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Mise à jour et annulation" ON public.reservations;
CREATE POLICY "Mise à jour et annulation"
ON public.reservations FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Suppression réservations par gérant" ON public.reservations;
CREATE POLICY "Suppression réservations par gérant"
ON public.reservations FOR DELETE USING (auth.role() = 'authenticated');

-- Dates bloquées : lecture publique, écriture réservée au gérant
DROP POLICY IF EXISTS "Lecture dates bloquées" ON public.blocked_dates;
CREATE POLICY "Lecture dates bloquées"
ON public.blocked_dates FOR SELECT USING (true);

DROP POLICY IF EXISTS "Gestion dates bloquées par gérant" ON public.blocked_dates;
CREATE POLICY "Gestion dates bloquées par gérant"
ON public.blocked_dates FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

-- Réglages du site : lecture publique, modification réservée au gérant connecté
DROP POLICY IF EXISTS "Lecture publique réglages site" ON public.site_settings;
CREATE POLICY "Lecture publique réglages site"
ON public.site_settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Modification réglages site par gérant" ON public.site_settings;
CREATE POLICY "Modification réglages site par gérant"
ON public.site_settings FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

-- Menu : lecture publique, ajout/modification/suppression réservés au gérant connecté
DROP POLICY IF EXISTS "Lecture publique menu" ON public.menu_items;
CREATE POLICY "Lecture publique menu"
ON public.menu_items FOR SELECT USING (true);

DROP POLICY IF EXISTS "Gestion menu par gérant" ON public.menu_items;
CREATE POLICY "Gestion menu par gérant"
ON public.menu_items FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

-- ==============================================================================
-- STOCKAGE D'IMAGES (SUPABASE STORAGE)
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('restaurant-media', 'restaurant-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Lecture publique images restaurant" ON storage.objects;
CREATE POLICY "Lecture publique images restaurant"
ON storage.objects FOR SELECT
USING (bucket_id = 'restaurant-media');

DROP POLICY IF EXISTS "Upload images par gérant connecté" ON storage.objects;
CREATE POLICY "Upload images par gérant connecté"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'restaurant-media' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Mise à jour images par gérant connecté" ON storage.objects;
CREATE POLICY "Mise à jour images par gérant connecté"
ON storage.objects FOR UPDATE
USING (bucket_id = 'restaurant-media' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Suppression images par gérant connecté" ON storage.objects;
CREATE POLICY "Suppression images par gérant connecté"
ON storage.objects FOR DELETE
USING (bucket_id = 'restaurant-media' AND auth.role() = 'authenticated');
