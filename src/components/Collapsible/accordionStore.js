/**
 * SECTIONS DÉPLIABLES · Bus d'ouverture.
 *
 * Les trois sections concernées (Commande directe, Jour/Nuit, Compose ta table)
 * sont éloignées les unes des autres sur la page. Chacune possède donc son
 * propre groupe dépliable, sans déplacer la mise en page existante.
 *
 * Ce petit module permet à la navigation, aux liens internes, aux boutons du
 * Hero ou au hash de l'URL de demander l'ouverture du bon panneau, sans
 * dépendre d'un état global React ni réécrire la logique des sections.
 */

/** Événement DOM écouté par chaque groupe dépliable. */
export const ACCORDION_OPEN_EVENT = 'elfuego:ouvrir-panneau';

/**
 * Correspondance entre une ancre existante du site et le panneau à ouvrir.
 * « #galerie » ouvre la comparaison jour / nuit : c'est le panneau dépliable
 * situé dans la section galerie, et le seul visé par un lien de navigation.
 */
export const PANNEAU_PAR_ANCRE = {
  '#commander': 'commander',
  '#composer': 'composer',
  '#galerie': 'jour-nuit',
  '#jour-nuit': 'jour-nuit'
};

/** Résout une ancre (ex. « #commander ») en identifiant de panneau. */
export function panneauDepuisAncre(ancre) {
  if (!ancre) return null;
  return PANNEAU_PAR_ANCRE[ancre] || null;
}

/** Demande l'ouverture d'un panneau précis, où que soit son groupe. */
export function ouvrirPanneau(id) {
  if (typeof document === 'undefined' || !id) return;
  document.dispatchEvent(
    new CustomEvent(ACCORDION_OPEN_EVENT, { detail: { id } })
  );
}
