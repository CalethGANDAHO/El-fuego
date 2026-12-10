import React, { useEffect, useRef, useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';

/**
 * PHASE 5 — Écran d'introduction.
 *
 * Un voile plein écran avec le nom du restaurant, affiché le temps que la
 * page se prépare, puis qui s'efface en fondu.
 *
 * Sécurité : trois garde-fous garantissent que l'écran ne peut JAMAIS rester
 * bloqué devant le site :
 *   1. il disparaît dès que le contenu est chargé ;
 *   2. il reste affiché au minimum une demi-seconde (pas de clignotement) ;
 *   3. il se retire tout seul après 2,5 secondes, quoi qu'il arrive.
 * Si JavaScript échoue avant son montage, il n'est simplement jamais affiché.
 */
export default function IntroLoader() {
  const { loading, settings } = useSiteContent();
  const momentDuMontage = useRef(Date.now());
  const [effacement, setEffacement] = useState(false);
  const [affiche, setAffiche] = useState(true);

  // 1 + 2 · Retrait une fois le contenu chargé, avec une durée minimale douce.
  useEffect(() => {
    if (loading) return undefined;
    const ecoule = Date.now() - momentDuMontage.current;
    const delai = Math.max(0, 600 - ecoule);
    const minuteur = setTimeout(() => setEffacement(true), delai);
    return () => clearTimeout(minuteur);
  }, [loading]);

  // 3 · Filet de sécurité absolu.
  useEffect(() => {
    const secours = setTimeout(() => setEffacement(true), 2500);
    return () => clearTimeout(secours);
  }, []);

  // Démontage après la fin du fondu.
  useEffect(() => {
    if (!effacement) return undefined;
    const minuteur = setTimeout(() => setAffiche(false), 560);
    return () => clearTimeout(minuteur);
  }, [effacement]);

  if (!affiche) return null;

  return (
    <div className={`intro-loader${effacement ? ' est-parti' : ''}`} aria-hidden="true">
      <div className="intro-loader__contenu">
        <span className="intro-loader__sous">
          {settings.identity.shortBrandLeft} {settings.identity.shortBrandRight}
        </span>
        <span className="intro-loader__marque">{settings.identity.name}</span>
        <span className="intro-loader__barre" />
      </div>
    </div>
  );
}
