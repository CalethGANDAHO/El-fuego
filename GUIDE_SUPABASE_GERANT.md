# Guide de mise en service Supabase (Gratuit) — El Fuego & Exoti’K

Ce guide explique en 4 étapes simples comment activer l'espace de gestion en ligne pour que toutes les modifications du gérant (Menu, Prix, Photos, Mails, Contacts, Horaires, Accueil) apparaissent **instantanément chez tous les clients**.

---

## Étape 1 : Créer votre projet Supabase (2 minutes, 100 % gratuit)

1. Rendez-vous sur **[supabase.com](https://supabase.com)** et cliquez sur **Start your project** (connexion via votre compte GitHub).
2. Cliquez sur **New project**.
3. Renseignez :
   - **Name :** `el-fuego-cotonou`
   - **Database Password :** choisissez un mot de passe solide et notez-le.
   - **Region :** choisissez la région la plus proche (ex. *West EU (Paris)* ou *London*).
4. Cliquez sur **Create new project** et attendez ~1 minute que le projet démarre.

---

## Étape 2 : Créer les tables et le stockage d'images

1. Dans le menu gauche de Supabase, cliquez sur **SQL Editor** puis sur **New query**.
2. Ouvrez le fichier **`supabase_setup.sql`** présent dans ce projet, copiez tout son contenu et collez-le dans l'éditeur SQL Supabase.
3. Cliquez sur **Run** (en bas à droite).  
   *(Cela crée automatiquement les tables `menu_items`, `site_settings`, `reservations`, `blocked_dates`, la sécurité RLS et le dossier d'images `restaurant-media`.)*

---

## Étape 3 : Créer et autoriser le compte de connexion du Gérant

1. Dans le menu gauche de Supabase, allez dans **Authentication** > **Sign In / Providers** et **désactivez** l'option **Allow new users to sign up** *(pour empêcher quiconque de créer un compte sur votre base)*.
2. Allez dans **Authentication** > **Users**.
3. Cliquez sur **Add user** > **Create new user**.
4. Entrez l'**adresse e-mail** et le **mot de passe** que le gérant utilisera pour ouvrir le cadenas sur le site web.
5. Cochez **Auto Confirm User** puis cliquez sur **Create user**.
6. Dans **SQL Editor**, exécutez cette ligne (en remplaçant l'e-mail par celui du gérant) pour lui donner les droits d'administration :
   ```sql
   INSERT INTO private.admin_users (user_id, email)
   SELECT id, email FROM auth.users WHERE email = 'votre-email-gerant@exemple.com'
   ON CONFLICT (user_id) DO NOTHING;
   ```

---

## Étape 4 : Connecter Supabase à Netlify

1. Dans Supabase, allez dans **Project Settings** (icône engrenage en bas à gauche) > **API** (ou **Data API**).
2. Copiez ces 2 informations :
   - **Project URL** (exemple : `https://xyzabc.supabase.co`)
   - **anon / public key** (clé publique commençant par `eyJ...`)
3. Rendez-vous sur votre tableau de bord **[app.netlify.com](https://app.netlify.com)** > votre site **El Fuego** > **Site configuration** > **Environment variables**.
4. Ajoutez (ou modifiez) ces 2 variables :
   - `VITE_SUPABASE_URL` = votre *Project URL*
   - `VITE_SUPABASE_ANON_KEY` = votre clé *anon public*
5. Allez dans **Deploys** > **Trigger deploy** > **Deploy site**.

---

## Étape 5 : Première synchronisation du menu

1. Ouvrez votre site en ligne et cliquez sur l'icône **Cadenas** en haut à droite.
2. Connectez-vous avec l'e-mail et le mot de passe créés à l'Étape 3.
3. Dans l'onglet **Menu & Prix**, cliquez une seule fois sur **« Synchroniser menu par défaut »** pour envoyer tous les plats actuels dans votre base Supabase.

C'est terminé ! Le gérant peut désormais modifier les plats, les prix (ou les masquer), changer les photos depuis son téléphone, modifier l'e-mail de contact, les horaires et les textes d'accueil en toute autonomie.
