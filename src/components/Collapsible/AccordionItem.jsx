import React, { useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAccordion } from './AccordionGroup';
import { ACCORDION_OPEN_EVENT } from './accordionStore';

/**
 * SECTIONS DÉPLIABLES · Panneau.
 *
 * Toute la barre d'en-tête est UN SEUL bouton (zone de clic large), placé dans
 * le niveau de titre demandé. Le contenu (les enfants) n'est jamais retiré du
 * DOM : il reste dans la page pour le référencement, et l'état interne de la
 * section (par exemple le panier de la commande) survit à la fermeture.
 */

/** Le visiteur a-t-il demandé à réduire les animations ? */
function prefereMoinsDeMouvement() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Amène doucement un élément à l'écran, sans passer sous la barre fixe. */
function ramenerEnVue(element) {
  if (!element) return;
  const cadre = element.getBoundingClientRect();
  const margeHaute = 96; // hauteur de la barre de navigation collante
  const dejaVisible = cadre.top >= margeHaute && cadre.bottom <= window.innerHeight;
  if (dejaVisible) return;

  // Un défilement doux est peut-être déjà en cours (clic sur un lien de la
  // navigation) : on ne le double pas, pour éviter une secousse inutile.
  if (window.__lenis && window.__lenis.isScrolling) return;

  const reduire = prefereMoinsDeMouvement();
  if (window.__lenis && typeof window.__lenis.scrollTo === 'function') {
    window.__lenis.scrollTo(element, { offset: -margeHaute, duration: reduire ? 0 : 1.1 });
  } else {
    element.scrollIntoView({ behavior: reduire ? 'auto' : 'smooth', block: 'start' });
  }
}

export default function AccordionItem({
  id,
  eyebrow,
  title,
  description,
  icon: Icone,
  niveauTitre = 3,
  children
}) {
  const { ouvertId, basculer, ouvrir } = useAccordion();
  const { t } = useLanguage();
  const ouvert = ouvertId === id;

  const enteteRef = useRef(null);
  const panneauRef = useRef(null);
  const defilementDemande = useRef(false);
  const premierRendu = useRef(true);

  const idEntete = `${id}-entete`;
  const idPanneau = `${id}-panneau`;
  const TitreTag = `h${niveauTitre}`;

  // Panneau fermé : on le retire du parcours clavier (aucun élément focalisable
  // caché ne reste accessible).
  useEffect(() => {
    const panneau = panneauRef.current;
    if (panneau) panneau.inert = !ouvert;
  }, [ouvert]);

  // Un lien de la navigation, un bouton du Hero ou le hash de l'URL demande
  // l'ouverture de ce panneau précis.
  useEffect(() => {
    const surDemande = (evenement) => {
      if (evenement.detail && evenement.detail.id === id) {
        ouvrir(id);
        // Ouvert par un lien : on veillera à rendre son en-tête bien visible.
        defilementDemande.current = true;
      }
    };
    document.addEventListener(ACCORDION_OPEN_EVENT, surDemande);
    return () => document.removeEventListener(ACCORDION_OPEN_EVENT, surDemande);
  }, [id, ouvrir]);

  // Après chaque ouverture / fermeture, la hauteur de la page change : on
  // redemande un calcul aux animations et au défilement fluide, à la fin de la
  // transition, pour que rien ne reste décalé.
  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }
    const duree = prefereMoinsDeMouvement() ? 0 : ouvert ? 480 : 320;
    const minuteur = window.setTimeout(() => {
      if (ouvert && defilementDemande.current) {
        defilementDemande.current = false;
        ramenerEnVue(enteteRef.current);
      }
      try {
        window.ScrollTrigger?.refresh?.();
        window.__lenis?.resize?.();
      } catch {
        /* un rafraîchissement qui échoue ne doit jamais casser l'interface */
      }
    }, duree);
    return () => window.clearTimeout(minuteur);
  }, [ouvert]);

  // Flèches haut / bas : passer d'un en-tête dépliable à l'autre au clavier.
  const surTouche = (evenement) => {
    if (evenement.key !== 'ArrowDown' && evenement.key !== 'ArrowUp') return;
    const entetes = Array.from(document.querySelectorAll('[data-accordeon-entete]'));
    const index = entetes.indexOf(evenement.currentTarget);
    if (index === -1) return;
    evenement.preventDefault();
    const suivant =
      evenement.key === 'ArrowDown'
        ? (index + 1) % entetes.length
        : (index - 1 + entetes.length) % entetes.length;
    entetes[suivant]?.focus();
  };

  return (
    <div className="accordeon" data-ouvert={ouvert ? 'true' : 'false'}>
      <TitreTag className="accordeon__titre-conteneur">
        <button
          type="button"
          ref={enteteRef}
          id={idEntete}
          data-accordeon-entete=""
          className="accordeon__entete"
          aria-expanded={ouvert}
          aria-controls={idPanneau}
          aria-label={`${title} — ${ouvert ? t('accFermer') : t('accOuvrir')}`}
          onClick={() => basculer(id)}
          onKeyDown={surTouche}
        >
          {Icone ? (
            <span className="accordeon__badge" aria-hidden="true">
              <Icone className="size-5" />
            </span>
          ) : null}

          <span className="accordeon__textes">
            {eyebrow ? <span className="accordeon__sur-titre">{eyebrow}</span> : null}
            <span className="accordeon__titre">{title}</span>
            {description ? (
              <span className="accordeon__description">{description}</span>
            ) : null}
          </span>

          <span className="accordeon__action" aria-hidden="true">
            <span className="accordeon__libelle">
              {ouvert ? t('accFermer') : t('accOuvrir')}
            </span>
            <span className="accordeon__chevron">
              <ChevronDown className="size-5" />
            </span>
          </span>
        </button>
      </TitreTag>

      <div
        className="accordeon__panneau"
        id={idPanneau}
        role="region"
        aria-labelledby={idEntete}
        ref={panneauRef}
      >
        <div className="accordeon__contenu">
          <div className="accordeon__interieur">{children}</div>
        </div>
      </div>
    </div>
  );
}
