import React from 'react';
import { useSiteContent } from '../context/SiteContentContext';

/**
 * PHASE 1 — Bandeau défilant (marquee).
 *
 * Aucun texte n'est inventé : la liste est construite à partir du contenu
 * réel du site (nom des deux enseignes, catégories du menu, quartier,
 * téléphone), donc si le gérant modifie ses réglages, le bandeau suit.
 *
 * Le contenu est affiché DEUX fois : c'est ce qui permet la boucle continue.
 * La seconde copie est masquée aux lecteurs d'écran (aria-hidden) pour
 * éviter une double lecture.
 *
 * @param {'solid'|'outline'} variant  fond plein (coloré) ou texte en contour
 * @param {boolean} reverse            sens de défilement inversé
 * @param {string[]} items             liste personnalisée (facultatif)
 */
export default function Marquee({ variant = 'solid', reverse = false, items: itemsFournis }) {
  const { menuCategories, settings } = useSiteContent();

  const items =
    itemsFournis && itemsFournis.length > 0
      ? itemsFournis
      : [
          `${settings.identity.shortBrandLeft} ${settings.identity.shortBrandRight}`,
          ...menuCategories.filter((categorie) => categorie.id !== 'all').map((categorie) => categorie.label),
          settings.identity.locationBadge,
          settings.contact.phoneFormatted
        ];

  const classes = [
    'marquee',
    variant === 'outline' ? 'marquee--outline' : '',
    reverse ? 'marquee--reverse' : ''
  ]
    .filter(Boolean)
    .join(' ');

  /** Une copie complète de la liste. */
  const groupe = (copie) => (
    <div className="marquee__group" aria-hidden={copie ? 'true' : undefined}>
      {items.map((libelle, index) => (
        <span className="marquee__item" key={`${libelle}-${index}`}>
          {libelle}
        </span>
      ))}
    </div>
  );

  return (
    <div className={classes}>
      <div className="marquee__track">
        {groupe(false)}
        {groupe(true)}
      </div>
    </div>
  );
}
