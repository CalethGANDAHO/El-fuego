# Inventaire du contenu du site

Ce document recense les valeurs de contenu par défaut présentes dans le code. Il s’agit d’un instantané du dépôt : le gérant peut remplacer certains réglages, articles, images et vidéos depuis l’espace d’administration ou Supabase. Pour les fonctionnalités, l’architecture et l’installation, consulter le [README principal](README.md).

## Identité et coordonnées

| Élément | Valeur initiale |
| --- | --- |
| Nom | El Fuego & Exoti’K |
| Activité | Restaurant · Pizzeria · Bar & Fruits Frais |
| Slogan | Le feu des grillades, la fraîcheur des fruits |
| Adresse | Rue 1368, Akpakpa, carrefour Le Bélier, Cotonou, Bénin |
| Repère | Akpakpa, carrefour Le Bélier (direction plage) |
| Téléphone affiché | +229 01 59 29 02 29 |
| WhatsApp | 2290159290229 (format international sans `+`) |
| E-mail initial | contact@elfuego-cotonou.com |
| Instagram | @Elfuego_Exotik; lien `https://instagram.com/Elfuego_Exotik` généré depuis ce pseudo |
| TikTok | [@e.l.fuego](https://www.tiktok.com/@e.l.fuego?is_from_webapp=1&sender_device=pc) |
| Google Maps | Plus Code `9F9W+728 Cotonou`; itinéraire : `https://maps.app.goo.gl/ANuupoKiUikMDqpY6`; carte intégrée dans `src/components/LocationAccess.jsx` |
| Devise affichée | FCFA |
| Badge de localisation | Cotonou · Akpakpa |

Les coordonnées de téléphone, WhatsApp, Instagram et Google Maps sont dans `src/data/restaurant.config.js`; les valeurs affichées par défaut (e-mail, horaires, liens et textes du Hero) sont assemblées dans `src/lib/siteContentService.js`.

## Accueil et horaires

- Titre principal : **Le feu des grillades, la fraîcheur des fruits.**
- Présentation : « Restaurant, pizzeria, bar à cocktails et comptoir de fruits frais d'exception à Akpakpa, Cotonou. Savourez nos créations sur place, à emporter ou en livraison rapide. »
- Image d’accueil initiale : `/images/facade_jeep.jpg`.
- Aucune note n’est affichée sur le site. L’ancien chiffre non vérifié et tout ancien réglage sauvegardé sont ignorés.
- Horaires affichés initialement : lundi–vendredi, 9h00–minuit; samedi–dimanche, 9h00–1h00 du matin.
- L’heure d’ouverture utilisée par le badge est 9 h, calculée dans le fuseau de Cotonou (UTC+1). La logique de statut et ses limites sont décrites dans le [README](README.md#limites-actuelles).

## Menu et commande

Les catégories configurées sont **Tout le menu**, **Grillades**, **Pizzas artisanales**, **Salades**, **Fruits & Jus** et **Cocktails & Boissons**. Une catégorie est masquée du menu en images si aucun article visible ne lui appartient.

### Articles affichés dans le menu initial

| Catégorie | Article | Prix initial | Description initiale |
| --- | --- | --- | --- |
| Grillades | Poisson braisé croustillant | 4 500 FCFA | Servi avec riz, tranches de concombre frais et sauces pimentées maison. |
| Grillades | Poisson & Légumes sautés | 5 000 FCFA | Poisson grillé accompagné de haricots verts, courgettes, carottes et riz parfumé. |
| Grillades | Demi-poulet rôti braisé | 4 000 FCFA | Demi-poulet rôti doré aux épices, frites maison croustillantes et salade. |
| Grillades | Ailes de poulet épicées | 3 500 FCFA | Ailes en sauce caramélisée et relevée, servies avec frites et dips. |
| Salades | Salade au saumon fumé | 4 500 FCFA | Saumon fumé noble, tomates fraîches, maïs doux et concombre sculpté. |
| Salades | Salade fraîcheur méditerranéenne | 3 000 FCFA | Laitue croquante, olives noires, concombre frais et oignons rouges marinés. |
| Fruits & Jus | Brochettes de fruits nappées | 2 500 FCFA | Brochettes de fruits de saison et fraises généreusement enrobées de chocolat fondu. |
| Fruits & Jus | Gâteau sculpté de fruits frais | 5 000 FCFA | Pastèque, ananas sucré et pommes sculptés et dressés en étages festifs. |
| Fruits & Jus | Salade de fruits Exoti’K | 2 000 FCFA | Coupe de fruits frais de saison cueillis à maturité, prête à déguster. |
| Fruits & Jus | Pièce montée de fruits VIP | Sur commande | Magnifique composition de fruits sculptés pour vos réceptions, anniversaires et mariages. |
| Cocktails & Boissons | Cocktail Arc-en-Ciel | 3 000 FCFA | Dégradé de couleurs aux saveurs fruitées et tropicales, servi bien givré. |
| Cocktails & Boissons | Blue Lagoon Exotique | 3 000 FCFA | Cocktail bleu rafraîchissant avec menthe fraîche et quartier de citron vert. |
| Cocktails & Boissons | Purple Velvet El Fuego | 3 500 FCFA | Fraise, citron vert et glace pilée pour une explosion de saveurs. |

Badges initiaux : **Spécialité** pour le Poisson braisé croustillant, **Populaire** pour le Demi-poulet rôti braisé, **Création** pour le Gâteau sculpté de fruits frais et **Signature** pour le Cocktail Arc-en-Ciel. Les autres articles n’ont pas de badge initial. Images, identifiants et catégories sont définis dans `src/data/menuData.js`. Le contenu chargé par défaut est disponible à la fois dans le menu et la commande.

### Articles de commande uniquement

Ces articles sont présents dans le catalogue initial de commande, mais `show_in_menu` est désactivé et aucun prix n’est fourni par défaut :

| Catégorie | Article | Description initiale |
| --- | --- | --- |
| Salades | Salade César | Laitue romaine, poulet grillé, croûtons dorés et sauce César maison. |
| Salades | Salade avocat crevettes | Avocat frais du Bénin, crevettes sautées et vinaigrette citronnée. |
| Pizzas | Pizza El Fuego | Création signature du chef, pâte fine artisanale et garniture généreuse. |
| Pizzas | Margherita classique | Sauce tomate maison, mozzarella fondante et basilic frais. |
| Pizzas | Quatre fromages | Mélange fondant de quatre fromages sélectionnés sur pâte croustillante. |
| Pizzas | Quatre saisons | Légumes grillés, jambon, champignons et olives noires. |
| Pizzas | Reine | Sauce tomate, mozzarella, jambon et champignons frais. |
| Pizzas | Fruits de mer | Crevettes, calamars marinés à l’ail et persil sur pâte fine. |
| Fruits & Jus | Assiette dégustation | Assortiment de fruits frais de saison préparés à la minute. |
| Cocktails & Boissons | Bière fraîche | Sélection de bières locales et internationales servies glacées. |
| Cocktails & Boissons | Jus naturel pressé | Ananas, mangue, bissap ou gingembre pressés du jour. |

Pizza El Fuego porte le badge initial **Signature**. Ces onze articles ont un prix et une image vides au départ; ils ne sont pas affichés dans le menu tant que le gérant ne les active pas.

Le gérant peut modifier les noms, descriptions, catégories, prix, disponibilités et options d’affichage dans **Menu & Prix**.

## Réservations

### Créneaux initiaux

| Heure | Capacité indicative configurée |
| --- | ---: |
| 12:00 | 40 |
| 13:00 | 45 |
| 14:00 | 35 |
| 18:30 | 35 |
| 19:30 | 50 |
| 20:30 | 55 |
| 21:30 | 55 |
| 22:30 | 45 |
| 23:30 | 30 |

Les capacités sont des métadonnées de configuration; le formulaire ne les utilise pas pour vérifier la disponibilité. Les choix de couverts affichés sont 1, 2, 3, 4, 5, 6, 8, 10, 12 et 15.

### Occasions proposées

- Dîner standard / Entre amis
- Déjeuner d'affaires
- Anniversaire / Célébration
- Soirée Karaoké & Musique
- Dîner romantique en amoureux
- Match sur grand écran
- Événement familial / Réunion de groupe

### Autres paramètres de réservation

Le fichier `src/data/restaurant.config.js` contient aussi les valeurs historiques suivantes : retenue de 15 minutes, durée standard de 120 minutes, limite de 25 couverts, seuil de grand groupe de 8 et limite de 3 réservations actives par téléphone. Elles ne sont pas appliquées par le parcours actif; aucune capacité n’est contrôlée et aucune table n’est retenue automatiquement. Une demande reçoit `EN_ATTENTE` et doit être confirmée par le restaurant. Voir [Limites actuelles](README.md#limites-actuelles).

## Vidéos

Le catalogue contient 43 fichiers sous `public/videos/`, décrits dans `src/data/videosData.js`. Les six premières entrées sont visibles au chargement initial; les autres sont masquées jusqu’à activation par le gérant.

| ID | Titre initial | Visible par défaut |
| --- | --- | --- |
| video1 | Burgers fondants | Oui |
| video2 | Pizzas maison | Oui |
| video3 | Grillades au feu de bois | Oui |
| video4 | Cocktails signature | Oui |
| video5 | Le cadre & l’ambiance | Oui |
| video6 | Soirées Chill & Groove | Oui |
| video7 | Ambiance El Fuego | Non |
| video8 | Bon après midi à vous … Nous sommes ouverts | Non |
| video9 | Bon debut de semaine à tous et à chacun | Non |
| video10 | Bon week-end à vous | Non |
| video11 | C’est LE WEEK-END Le cadre idéal pour vos dates en… | Non |
| video12 | C’est le week-end… Nos portes vous sont grandements… | Non |
| video13 | Ça donnes envie n’est ce pas DAMALA Azar jean Roland B… | Non |
| video14 | Dans cadre extrêmement beau … offrez vous des moments de… | Non |
| video15 | De très bon cocktail à votre gout Nous situé à akpakpa le… | Non |
| video16 | e.l.fuego - 7467690534769937670 | Non |
| video17 | e.l.fuego - 7476844094501768454 | Non |
| video18 | e.l.fuego - 7527336841884798264 (1) | Non |
| video19 | El Fuego…. Les meilleurs pizza de cotonou | Non |
| video20 | Excellent Dimanche a vous | Non |
| video21 | Journée internationale de la femme | Non |
| video22 | La meilleure adresse pour un week-end pleine de… | Non |
| video23 | La tabaski vient à grand pas… Retrouvez vous… | Non |
| video24 | Le week-end a débuté… Faites un tour pour de nouvelle… | Non |
| video25 | Nos stand sur le Festival welove Eya Regalez vous avec… | Non |
| video26 | Nous sommes ouvert tous les jours sauf les mardis… | Non |
| video27 | Nous sommes ouverts | Non |
| video28 | Nous vous proposons une variété de mets africains et… | Non |
| video29 | Passez vos commandes au +229 0159290229 | Non |
| video30 | Profitez pleinement de vos soirées de Noël avec nous dans… | Non |
| video31 | Quand le talent rencontre le goût… À El Fuego, notre… | Non |
| video32 | Réponse à Juluis Merci beaucoup | Non |
| video33 | RESTAURANT EL FUEGO | Non |
| video34 | Retrouvez nous sur le cette année pour déguster nos… | Non |
| video35 | Sur le plus grand événement de l’année nous sommes situés… | Non |
| video36 | T’as juste aussi envie de lui montrer qu’elle est… | Non |
| video37 | Toujours disponible pour mieux vous aider à nous… | Non |
| video38 | Un weekend de fete commence… Passez déguster vos mets… | Non |
| video39 | Vos moments de plaisirs sont uniques # | Non |
| video40 | We’re open | Non |
| video41 | Welcome to all nigerians who is living in BENIN REPUBLIC… | Non |
| video42 | Ambiance El Fuego | Non |
| video43 | Quand la viande fraîche de Steakhouse229 rencontre… | Non |

Les titres affichés dans ce tableau sont ceux du catalogue source, y compris les points de suspension présents dans certaines chaînes. `src/data/videosData.js` est la référence exacte des titres et chemins de fichiers. Le gérant peut changer la sélection, pas le titre depuis l’onglet Vidéos.

## Galerie d’ambiance

Galerie initiale (images dans `public/images/`) :

| ID | Légende | Catégorie |
| --- | --- | --- |
| facade_night | Façade illuminée de nuit | Extérieur |
| sign_night | Enseigne lumineuse El Fuego | Néon |
| interior | Salle climatisée au sol en damier | Intérieur |
| facade_jeep | Terrasse en bois et Jeep | Ambiance |
| flyer | Créations gourmandes du Chef | Carte |
| sign_elfuego | Ambiance bar & grillades | Lounge |

Les autres images locales livrées sous `public/images/` sont les photos d’articles `chicken.jpg`, `cocktail_blue.jpg`, `cocktail_purple.jpg`, `cocktail_rainbow.jpg`, `fish.jpg`, `fish_veg.jpg`, `fruit_bowl.jpg`, `fruit_plate.jpg`, `fruit_skewers.jpg`, `fruit_stack.jpg`, `fruit_tower.jpg`, `fruit_tray.jpg`, `salad_green.jpg`, `salad_salmon.jpg` et `wings.jpg`, ainsi que `sign_exotik.jpg` (visuel de la section des deux enseignes) et `logos.png` (pied de page). `flyer.jpg` figure aussi dans la galerie initiale. Les fichiers `video1_poster.jpeg` à `video5_poster.jpeg` sont des affiches vidéo; les 43 vidéos sont listées ci-dessus et stockées dans `public/videos/`.

## Avis et note Google

Aucun témoignage, nom de client, note ou nombre d’avis n’est actuellement affiché sur le site, car ces données statiques n’ont pas pu être authentifiées. La section propose uniquement un lien vers la fiche Google Maps : `https://maps.app.goo.gl/ANuupoKiUikMDqpY6`. Pour réafficher une note ou des commentaires, le restaurant doit d’abord les comparer à la fiche et valider les textes.

## Atouts et événements

Les six cartes de caractéristiques actuellement affichées sont :

- Parking Gratuit Sécurisé — emplacement spacieux et gardiennage sur place.
- Salle Climatisée & Terrasse — choix entre terrasse et intérieur climatisé.
- Écran Géant Matchs — diffusion de grands matchs de football.
- Soirées Karaoké & DJ — mardi karaoké et musique le week-end.
- Événements & Familles — accueil des groupes et anniversaires.
- Hygiène & Qualité — sélection quotidienne de produits frais.

`src/data/eventsData.js` contient également ces trois fiches, qui ne sont pas rendues par l’application actuelle :

| Jour | Événement | Description | Badge |
| --- | --- | --- | --- |
| Mardi | Soirée Karaoké & Grillades | Prenez le micro, chantez vos morceaux préférés et dégustez nos ailes de poulet relevées. | Chant & Fun |
| Vendredi | Live Afrobeats & Mix DJ | Ambiance musicale sur la terrasse en bois pour démarrer le week-end en beauté. | Cocktails & Groove |
| Samedi & Dimanche | Grands Matchs sur Écran Géant | Retransmission en direct des championnats européens avec offres pizzas & bières fraîches. | Supporters |

## Traductions

Les dictionnaires français, anglais et yorùbá sont dans `src/context/LanguageContext.jsx`. Les traductions couvrent les éléments de navigation et de nombreux libellés; plusieurs descriptions, données de menu, avis et textes secondaires restent en français.

## Fichiers de référence

| Contenu | Source principale |
| --- | --- |
| Identité, coordonnées, politique et créneaux | `src/data/restaurant.config.js` |
| Réglages initiaux, horaires et articles de commande supplémentaires | `src/lib/siteContentService.js` |
| Articles et catégories du menu | `src/data/menuData.js` |
| Photos de galerie | `src/data/galleryData.js` |
| Vidéos et titres | `src/data/videosData.js` |
| Avis | `src/data/reviewsData.js` et `src/components/ReviewsSection.jsx` |
| Cartes de caractéristiques | `src/components/Features.jsx` |
| Dictionnaires de langue | `src/context/LanguageContext.jsx` |
| Sections effectivement assemblées et ordre d’affichage | `src/App.jsx` |
