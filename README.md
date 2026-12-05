# El Fuego & Exoti’K

Site vitrine et outils de commande/réservation pour **El Fuego & Exoti’K**, restaurant, pizzeria, bar et comptoir de fruits frais à Akpakpa, Cotonou, Bénin.

Cette documentation décrit le comportement actuellement implémenté dans le dépôt. Les contenus commerciaux (prix, horaires, témoignages) sont des valeurs initiales et peuvent différer des informations en vigueur au restaurant.

## Technologies

- **Interface** : React 18, JavaScript (modules ES), Vite 6 et Tailwind CSS 3.
- **Services externes** : Supabase JS 2 pour la persistance/authentification lorsqu’il est configuré; WhatsApp pour transmettre les demandes au restaurant; Google Maps pour l’itinéraire, la carte et le lien vers les avis.
- **Fonctions d’interface** : `qrcode` pour le QR code du Pass, `xlsx` pour l’export des réservations, `canvas-confetti` pour l’animation de confirmation, `lucide-react` pour les icônes.
- **Hébergement** : Netlify; il n’y a pas de serveur applicatif Node personnalisé dans ce dépôt.

## Sommaire

- [Parcours du site](#parcours-du-site)
- [Inventaire du contenu initial](#inventaire-du-contenu-initial)
- [Fonctions client](#fonctions-client)
- [Espace gérant](#espace-gérant)
- [Données et persistance](#données-et-persistance)
- [Installation locale](#installation-locale)
- [Configuration Supabase](#configuration-supabase)
- [Déploiement Netlify](#déploiement-netlify)
- [Structure du projet](#structure-du-projet)
- [Limites actuelles](#limites-actuelles)
- [Sécurité et maintenance](#sécurité-et-maintenance)

## Parcours du site

La page est une application React à page unique. Les sections sont rendues dans cet ordre :

1. **Navigation** : accès aux sections, téléphone, changement de thème, choix de langue et accès discret au tableau de bord.
2. **Accueil (Hero)** : photo principale, titre et présentation, badge d’ouverture, note Google et raccourcis pour réserver, commander ou appeler.
3. **El Fuego & Exoti’K** : présentation des deux enseignes.
4. **Menu** : catégories, plats disponibles, photos, descriptions et prix configurables; une fiche détaillée permet de commencer une réservation pour le plat choisi.
5. **Commande directe** : sélection des articles et quantités, coordonnées et envoi d’un récapitulatif prérempli sur WhatsApp.
6. **Réservation** : formulaire en deux étapes, gestion d’une réservation existante et création d’un Pass VIP avec QR code.
7. **Vidéos** : mur horizontal de vidéos verticales, sélection publiée, bouton « Voir plus de vidéos » et liens Instagram/TikTok.
8. **Galerie d’ambiance** : photos en grille et agrandissement dans une visionneuse.
9. **Avis** : lien vers Google Maps. Aucun témoignage ni chiffre de note n’est affiché localement tant qu’il n’a pas été vérifié.
10. **Atouts** : parking, salle/terrasse, retransmissions, événements et autres caractéristiques affichés sous forme de cartes.
11. **Accès & horaires** : adresse, horaires, téléphone, e-mail, itinéraire Google Maps, WhatsApp et carte intégrée.
12. **Pied de page** : identité, e-mail, Instagram, copyright et signature vers le [prospectus El-Sabaoth Digital Solutions](https://prospectus-c9op.netlify.app/).

Sur mobile, la navigation devient un menu déroulant et une barre fixe donne accès au menu, à la commande, à la réservation et à l’appel. Un bouton WhatsApp flottant reste également disponible.

## Inventaire du contenu initial

Les valeurs initiales détaillées (coordonnées, horaires, plats et descriptions, créneaux, occasions, vidéos, galerie, avis, événements et fichiers sources) sont recensées dans [`INVENTAIRE_CONTENU.md`](INVENTAIRE_CONTENU.md). Cet inventaire décrit le dépôt; les contenus modifiés par le gérant dans Supabase ou le navigateur peuvent donc différer.

## Fonctions client

### Langue et apparence

- Trois choix de langue sont disponibles : français, anglais et yorùbá.
- La traduction couvre les libellés courants de l’interface; une partie des contenus et textes de certaines sections reste rédigée en français.
- Les thèmes jour et nuit sont sélectionnables. La préférence est conservée dans le navigateur.
- La langue est elle aussi mémorisée dans le navigateur.

### Menu et commande

- Le menu utilise les articles disponibles et autorisés à apparaître dans le menu.
- Les catégories sont générées à partir des articles effectivement visibles.
- Les prix peuvent être masqués globalement depuis le tableau de bord.
- La commande utilise les articles autorisés dans la commande, indépendamment de leur présence dans le menu.
- Le client choisit livraison, retrait ou consommation sur place, puis ajoute son nom, son numéro WhatsApp, et éventuellement une adresse de livraison et des précisions.
- Le site ouvre WhatsApp avec les articles et quantités sélectionnés. Le montant final et le délai sont à confirmer par le restaurant; le site ne calcule pas de total de panier.

### Réservation et Pass VIP

Le parcours actif comporte **deux étapes** :

1. Choix d’une date, du nombre de couverts, de l’heure, d’une occasion et de demandes particulières.
2. Saisie du nom, du téléphone béninois et, facultativement, de l’adresse e-mail; un récapitulatif précède l’envoi.

Les créneaux par défaut sont définis dans `src/data/restaurant.config.js`. Les choix de couverts affichés dans le formulaire vont de 1 à 15, avec des valeurs prédéfinies. Une demande enregistrée reçoit une référence au format `FUEGO-AAAA-XXXX` et le statut **`EN_ATTENTE`**; WhatsApp s’ouvre avec un récapitulatif à envoyer au restaurant. Le Pass avec QR code est un récapitulatif de demande, pas une confirmation de table.

Le restaurant doit vérifier la disponibilité et confirmer la demande. Le formulaire ne contrôle pas les places restantes, ne bloque pas un créneau et ne garantit pas de table. « Gérer ma demande » permet de rechercher une demande par référence, de consulter les détails retournés et de demander son annulation. Le honeypot invisible du formulaire sert de protection anti-robot élémentaire.

### Vidéos et réseaux sociaux

- Le catalogue initial contient 43 vidéos dans `src/data/videosData.js`; seules celles marquées `visible: true` sont affichées au départ.
- Les vidéos se lancent dans une fenêtre de lecture après sélection. Le catalogue complet peut être développé/réduit.
- Les liens Instagram sont modifiables dans l’espace gérant. Le lien TikTok est actuellement défini dans `src/components/VideosSection.jsx`.

## Espace gérant

L’accès se fait depuis le cadenas de la navigation. Une fois authentifié, le tableau de bord comprend cinq onglets :

- **Menu & Prix** : créer, modifier, filtrer, rendre disponible/indisponible, afficher/masquer ou supprimer un article; gérer l’image, le prix, la catégorie et le badge; synchroniser le menu initial; afficher ou masquer les prix.
- **Contacts, Mails & Horaires** : modifier l’identité affichée, l’adresse, le téléphone, WhatsApp, l’e-mail, Instagram, Google Maps et les textes/paramètres d’horaires.
- **Accueil & Images** : modifier les textes du Hero, l’image principale et les images de galerie.
- **Vidéos** : activer ou masquer chacune des vidéos du catalogue.
- **Réservations VIP** : consulter les réservations disponibles dans la source de données active, actualiser la liste, modifier le statut et exporter un fichier Excel.

Les images chargées par l’administration sont redimensionnées côté navigateur (largeur maximale 1400 px, JPEG qualité 82 %) avant envoi. Avec Supabase configuré, elles sont stockées dans le bucket public `restaurant-media`; sans Supabase, l’image est conservée comme donnée locale au navigateur.

## Données et persistance

### Mode local

Sans Supabase, le site vitrine utilise ses données par défaut et le navigateur peut conserver des préférences/cache locaux. En développement, le service de réservation peut aussi utiliser `localStorage`. En production, l’administration et l’enregistrement des demandes sont désactivés sans Supabase : le site ne doit pas laisser croire qu’une demande locale a été partagée.

Clés utilisées :

| Clé | Contenu |
| --- | --- |
| `elfuego_site_settings_v1` | Réglages affichés du site |
| `elfuego_menu_items_v1` | Articles du menu et de commande |
| `elfuego_reservations_data` | Réservations de développement hors Supabase |
| `fuego_lang` | Langue choisie |
| `fuego_vibe` | Thème jour/nuit |

### Mode Supabase

Quand `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` sont valides, l’application essaie de lire/écrire les réglages et le menu dans Supabase. Les versions locales servent de cache et de solution de repli. Les changements de contenu sont chargés au démarrage/rafraîchissement; le code ne met pas en place d’abonnement Supabase Realtime.

En production, les réservations sont insérées dans `public.reservations`; si Supabase manque ou si l’insertion échoue, le formulaire affiche une erreur et n’enregistre pas la demande dans le seul navigateur. En développement, un stockage local de secours reste disponible. L’onglet gérant affiche une erreur lisible si les réservations partagées ne peuvent pas être chargées.

Le script principal de base de données est [`supabase_setup.sql`](supabase_setup.sql). Il configure notamment :

| Objet | Rôle |
| --- | --- |
| `public.site_settings` | Réglages JSON du site |
| `public.menu_items` | Articles, disponibilité, affichage, prix et ordre |
| `public.reservations` | Réservations et statuts |
| `public.blocked_dates` | Dates bloquées (table créée; non consommée par le formulaire actuel) |
| `private.admin_users` et `private.is_admin()` | Autorisation des comptes gérants |
| `get_reservation_by_reference` | Recherche limitée par référence |
| `cancel_reservation_by_reference` | Annulation par référence |
| `restaurant-media` | Images publiques du site, téléversement réservé au gérant |

Le statut initial des nouvelles lignes est `EN_ATTENTE`. Pour une base existante, appliquer [`supabase_pending_reservation_migration.sql`](supabase_pending_reservation_migration.sql); les réservations déjà enregistrées ne sont pas automatiquement requalifiées.

Le script active RLS : lecture publique du contenu du site et du menu, création publique de demandes de réservation, et opérations de gestion restreintes aux administrateurs authentifiés. La recherche et l’annulation par référence sont exposées via des fonctions SQL dédiées.

Pour créer la base et le compte gérant, suivre [`GUIDE_SUPABASE_GERANT.md`](GUIDE_SUPABASE_GERANT.md). N’exécutez pas le script simplifié présent dans `restaurant-booking-kit/` pour la production : il s’agit d’un ancien exemple sans les protections du script racine.

## Installation locale

Prérequis : Node.js et npm. Le fichier `package-lock.json` permet une installation reproductible.

```bash
npm ci
npm run dev
```

Vite ouvre le navigateur et écoute sur le port `3000` (voir `vite.config.js`). Pour générer et prévisualiser le site de production :

```bash
npm run build
npm run preview
```

La compilation crée `dist/`. Les scripts npm disponibles sont `dev`, `build` et `preview`; aucun script de test automatisé ni de lint n’est défini actuellement.

### Variables d’environnement

Créer un fichier `.env` à la racine pour le développement local; `.env` est exclu de Git.

```dotenv
VITE_SUPABASE_URL=https://<project-id>.supabase.co
VITE_SUPABASE_ANON_KEY=<cle-anon-publique>
```

L’administration n’utilise aucun mot de passe de secours intégré au code. Sans Supabase Auth configuré, l’accès gérant est désactivé; configurez Supabase plutôt que de définir un mot de passe `VITE_*`. Toute variable `VITE_*` est intégrée au code envoyé au navigateur. Ne jamais mettre une clé `service_role` dans une variable `VITE_*`.

## Configuration Supabase

1. Créer un projet Supabase.
2. Exécuter le fichier racine `supabase_setup.sql` depuis le SQL Editor.
3. Créer le compte gérant dans Supabase Auth et l’autoriser dans `private.admin_users` (voir le guide détaillé).
4. Ajouter `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans les variables d’environnement Netlify.
5. Pour une base déjà initialisée avec l’ancien schéma, appliquer `supabase_pending_reservation_migration.sql`.
6. Redéployer le site et synchroniser les articles initiaux depuis **Menu & Prix**.

Sans ces étapes, l’application reste utilisable en mode local, mais ses contenus et réservations ne sont pas centralisés.

## Déploiement Netlify

La configuration [`netlify.toml`](netlify.toml) définit :

- commande de compilation : `npm run build`;
- dossier publié : `dist`;
- redirection SPA vers `/index.html`;
- en-têtes de sécurité et cache longue durée pour `/assets/*`.

Le fichier `index.html` fournit le titre, la description, les métadonnées Open Graph/Twitter (titre, texte et image) et le favicon. L’image d’aperçu est actuellement servie depuis le dépôt GitHub public; l’URL canonique du site n’a pas pu être déterminée depuis le dépôt. La page masque aussi certains widgets Netlify injectés (tiroir/badge). `public/robots.txt` autorise l’exploration; les données structurées Schema.org ne sont pas configurées.

## Structure du projet

```text
src/
  App.jsx                         Assemblage et ordre des sections
  main.jsx                        Point d’entrée React
  components/                     Sections, navigation et interface gérant
    Reservation/                  Formulaire, gestion, confirmation et Pass VIP
    AdminDashboard/               Onglets de gestion
    icons/                        Icônes de marque
  context/
    LanguageContext.jsx            Traductions et langue
    SiteContentContext.jsx         État partagé du menu et des réglages
    VibeContext.jsx                Thème et badge d’ouverture
  data/
    restaurant.config.js           Identité, contacts, horaires, créneaux et occasions
    menuData.js                    Menu initial
    galleryData.js                 Galerie initiale
    videosData.js                  Catalogue vidéo initial
    reviewsData.js                 Liste vide en attendant la validation d’avis réels
    eventsData.js                  Données d’événements (non rendues par App actuellement)
  lib/
    siteContentService.js          Chargement, cache, sauvegarde et médias
    reservationService.js          Réservations et liens WhatsApp
    supabase.js                    Initialisation Supabase
    exportExcel.js                 Export des réservations
    utils.js                       Formatage et utilitaires CSS
  styles/index.css                 Variables de thème, styles globaux et animations
public/
  images/                          Images locales du site
  videos/                          Vidéos locales
  robots.txt                       Directive d’exploration
restaurant-booking-kit/            Configuration et ancien SQL d’exemple
supabase_setup.sql                 Schéma et politiques destinés au site principal
supabase_pending_reservation_migration.sql  Migration pour une base existante
GUIDE_SUPABASE_GERANT.md           Guide de création du projet et du compte gérant
INVENTAIRE_CONTENU.md              Inventaire des valeurs de contenu initiales
package.json                       Dépendances et scripts npm
index.html                         Document HTML, métadonnées et démarrage
netlify.toml                       Paramètres de build et de publication
```

`Step3ContactConfirm.jsx` est un ancien composant non utilisé par le parcours actuel; la réservation active utilise `Step1DateTime.jsx` et `Step2ContactConfirm.jsx`.

## Limites actuelles

Ces comportements ne doivent pas être confondus avec des fonctionnalités déjà implémentées :

- Les capacités par créneau, limites par téléphone, durée de réservation, seuil d’acompte et durée de retenue configurée (15 minutes) ne sont pas appliqués par le parcours actif.
- Le formulaire ne vérifie pas les places restantes et ne lit pas `blocked_dates`. Il propose les créneaux statiques définis dans la configuration.
- Le formulaire actif ne demande pas de zone/salle; la colonne `zone_id` appartient au schéma historique et a une valeur par défaut côté base.
- Les nouvelles demandes portent le statut `EN_ATTENTE`; elles ne sont pas une confirmation de table. Le personnel doit vérifier la disponibilité et confirmer manuellement.
- Aucun mécanisme de gestion automatique de capacité ni de prévention des doubles réservations n’est implémenté.
- Le QR code du Pass encode les détails de la réservation; aucune application ou route de scan/validation n’est incluse.
- L’adresse e-mail peut être enregistrée, mais aucun e-mail de confirmation n’est envoyé.
- Les avis et notes ne sont pas synchronisés avec Google. Les anciens témoignages et chiffres fixes ont été retirés faute de vérification; la section renvoie vers la fiche Google Maps.
- Les événements sont décrits dans `eventsData.js`, mais aucune section de l’application ne les affiche actuellement.
- Le badge d’ouverture utilise l’heure de Cotonou et l’heure d’ouverture configurée; la logique actuelle n’applique pas une plage complète de fermeture pour déterminer l’état.

## Sécurité et maintenance

- Garder les politiques RLS du script racine et vérifier les droits avant toute modification SQL.
- Utiliser un compte gérant Supabase; désactiver les inscriptions publiques dans Supabase Auth.
- Ne pas définir de mot de passe administrateur `VITE_*`; le tableau de bord exige Supabase Auth et reste désactivé sans cette configuration.
- L’`anon key` est prévue pour le navigateur, mais la protection des données dépend des politiques RLS. La clé `service_role` ne doit jamais être publiée.
- La réservation publique permet l’insertion et l’accès à des fonctions par référence; garder les références privées.
- Les changements locaux non synchronisés peuvent disparaître lors du changement de navigateur/appareil. Supabase est nécessaire pour partager le contenu et les réservations entre appareils.
- Avant une mise à jour du schéma, comparer `supabase_setup.sql` avec la base déjà en service; `CREATE TABLE IF NOT EXISTS` ne migre pas automatiquement toutes les anciennes colonnes ou politiques.
- Après une modification du site, lancer `npm run build` avant le déploiement.

Après chaque déploiement, vérifier les deux variables Supabase dans Netlify, faire une réservation de test, confirmer sa présence dans le tableau de bord sur un autre appareil, puis supprimer la donnée de test. Le dépôt ne permet pas à lui seul de vérifier les variables du site Netlify en production.

## Kit de réservation

`restaurant-booking-kit/` contient une configuration d’exemple et un ancien script SQL; il ne constitue pas une application React autonome et ne contient pas une copie complète du site. Lire son [`README.md`](restaurant-booking-kit/README.md) avant de le réutiliser. Pour le site El Fuego, utiliser `src/data/restaurant.config.js` et le script sécurisé racine.

---

© El Fuego & Exoti’K — Cotonou, Bénin.
