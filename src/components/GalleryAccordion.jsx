import React, { useState } from 'react';
import { ZoomIn } from 'lucide-react';

/**
 * PHASE 2 — Galerie en accordéon.
 *
 * Remplace l'ancienne grille : les photos sont maintenant des panneaux qui
 * s'élargissent au survol (bureau) et s'agrandissent au toucher (mobile).
 * Un clic ouvre toujours la même visionneuse plein écran qu'avant.
 *
 * Les textes, les images et leurs descriptions proviennent du contenu réel
 * du site : rien n'est inventé ni renommé.
 *
 * @param {Array} images   photos de la galerie ({ id, image, title })
 * @param {Function} onOpen appelé au clic pour ouvrir la visionneuse
 */
export default function GalleryAccordion({ images = [], onOpen }) {
  const [panneauActif, setPanneauActif] = useState(images[0]?.id ?? null);

  if (images.length === 0) return null;

  return (
    <div className="galerie-accordeon">
      {images.map((item) => (
        <button
          type="button"
          key={item.id}
          className={`galerie-accordeon__panneau${panneauActif === item.id ? ' est-actif' : ''}`}
          onMouseEnter={() => setPanneauActif(item.id)}
          onFocus={() => setPanneauActif(item.id)}
          onClick={() => onOpen?.(item)}
          aria-label={`Agrandir la photo : ${item.title}`}
        >
          <img
            src={item.image}
            alt={item.title}
            className="galerie-accordeon__image"
            loading="lazy"
            decoding="async"
          />
          <span className="galerie-accordeon__voile" aria-hidden="true" />
          <span className="galerie-accordeon__loupe" aria-hidden="true">
            <ZoomIn className="size-6 drop-shadow-lg" />
          </span>
          <span className="galerie-accordeon__titre">{item.title}</span>
        </button>
      ))}
    </div>
  );
}
