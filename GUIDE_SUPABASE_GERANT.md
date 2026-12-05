# Guide de mise en service Supabase — El Fuego & Exoti’K

Ce guide connecte le site à Supabase afin de partager le menu, les réglages et les réservations entre les visiteurs et les appareils. Les contenus mis à jour sont récupérés lors du chargement/rafraîchissement du site; le projet ne configure pas d’abonnement Supabase Realtime.

Les offres, limites et tarifs de Supabase peuvent évoluer; vérifiez les conditions actuelles sur [supabase.com](https://supabase.com).

## 1. Créer le projet

1. Connectez-vous à Supabase et créez un projet.
2. Choisissez un nom, une région adaptée et un mot de passe de base de données fort.
3. Conservez le mot de passe dans un gestionnaire sécurisé. Il ne sert pas de mot de passe de connexion au site.

## 2. Créer le schéma et le stockage

1. Dans Supabase, ouvrez **SQL Editor** puis **New query**.
2. Copiez et exécutez le contenu du fichier racine [`supabase_setup.sql`](supabase_setup.sql). Ne prenez pas le script d’exemple dans `restaurant-booking-kit/`.
3. Le script principal crée les tables `reservations`, `blocked_dates`, `site_settings`, `menu_items`, les politiques RLS, les fonctions RPC de recherche/annulation, le schéma privé d’administration et le bucket `restaurant-media`.

Pour un projet Supabase **déjà créé avec une ancienne version** du schéma, exécutez [`supabase_pending_reservation_migration.sql`](supabase_pending_reservation_migration.sql) afin d’autoriser le statut `EN_ATTENTE`. Une base neuve créée depuis le script racine n’a pas besoin de cette migration.

Le formulaire ne consulte pas `blocked_dates` et ne vérifie pas la capacité disponible par créneau. Une demande n’est pas une confirmation de table; le restaurant doit confirmer la disponibilité manuellement.

## 3. Créer le compte gérant

1. Dans **Authentication** > **Sign In / Providers**, désactivez les inscriptions publiques.
2. Dans **Authentication** > **Users**, créez l’utilisateur du gérant avec son adresse e-mail et un mot de passe fort; confirmez le compte.
3. Autorisez ce compte dans le schéma privé en exécutant la requête ci-dessous et en remplaçant l’adresse :

   ```sql
   INSERT INTO private.admin_users (user_id, email)
   SELECT id, email FROM auth.users
   WHERE email = 'gerant@exemple.com'
   ON CONFLICT (user_id) DO NOTHING;
   ```

Le cadenas du site utilise Supabase Auth lorsque les variables Supabase sont configurées. Les politiques RLS du script vérifient ensuite les droits du compte gérant.

## 4. Configurer le site

Récupérez dans **Project Settings** > **API** l’URL du projet et la clé **anon/public**. Ajoutez ces variables dans l’environnement de build.

Pour un développement local, créez un fichier `.env` à la racine :

```dotenv
VITE_SUPABASE_URL=https://<project-id>.supabase.co
VITE_SUPABASE_ANON_KEY=<cle-anon-publique>
```

Pour Netlify, ouvrez les variables d’environnement du site et définissez les mêmes deux noms, puis déclenchez un nouveau déploiement.

**N’ajoutez jamais de clé `service_role` à une variable `VITE_*`** : les variables préfixées `VITE_` sont intégrées au JavaScript envoyé au navigateur. La clé anon est prévue pour le client; la sécurité repose sur les politiques RLS.

## 5. Initialiser le menu

1. Ouvrez le site après le déploiement.
2. Cliquez sur le cadenas et connectez-vous avec le compte gérant.
3. Dans **Menu & Prix**, utilisez **Synchroniser menu par défaut** pour insérer le catalogue initial dans `menu_items`.

Les ajouts ou modifications du menu et des réglages sont enregistrés dans Supabase. Les autres navigateurs les récupèrent à leur prochain chargement; les changements ne sont pas diffusés en temps réel.

## Fonctionnement sans Supabase

Sans les deux variables valides, le site peut afficher son contenu initial, mais l’administration est désactivée et le formulaire de réservation en production refuse d’enregistrer une demande. En développement seulement, le site peut utiliser `localStorage` comme solution locale.

Il n’existe pas de mot de passe administrateur de secours dans le code. Ne définissez pas `VITE_ADMIN_PASSWORD`; les variables `VITE_*` sont visibles dans le code client. Utilisez Supabase Auth et conservez les inscriptions publiques désactivées.

Pour l’architecture complète et les limites fonctionnelles, voir le [README du projet](README.md).
