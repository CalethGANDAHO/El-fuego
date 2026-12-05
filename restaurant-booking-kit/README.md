# Kit de réservation — fichiers de référence

Ce dossier regroupe des éléments de départ liés à la configuration et au schéma d’une réservation :

- `restaurant.config.js` : exemple d’identité, de ville et de coordonnées WhatsApp.
- `supabase_setup.sql` : ancien schéma SQL minimal de démonstration.

## Important

Ce dossier **n’est pas une application autonome** : il ne contient ni `package.json`, ni composants React, ni l’ensemble des services de réservation du site principal.

Le script SQL de ce dossier est un exemple historique et ne reprend pas les protections complètes (authentification gérant et politiques RLS) du script [`../supabase_setup.sql`](../supabase_setup.sql). **Ne l’exécutez pas sur une base de production.** Pour le site El Fuego, utilisez le script racine et suivez [`../GUIDE_SUPABASE_GERANT.md`](../GUIDE_SUPABASE_GERANT.md).

Pour adapter réellement le site à un autre établissement, il faut également adapter les sources `src/data/restaurant.config.js`, les libellés et contenus, les paramètres Supabase/RLS et tester le parcours complet. Modifier uniquement ce fichier d’exemple ne reconfigure pas l’application principale.
