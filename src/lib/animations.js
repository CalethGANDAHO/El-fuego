/**
 * PHASE 1 — Animations du site.
 *
 * Rôle de ce module :
 *   1. brancher le scroll fluide (Lenis) en douceur ;
 *   2. faire apparaître les blocs au scroll (une seule fois, puis on nettoie).
 *
 * Les bibliothèques GSAP, ScrollTrigger et Lenis sont chargées par CDN
 * (versions figées) depuis index.html. Ici on les lit depuis `window`.
 *
 * Sécurité : si une bibliothèque manque, si le navigateur refuse l'animation
 * ou si une erreur survient, on ne cache RIEN et le site reste normalement
 * lisible et utilisable (aucune fonctionnalité n'en dépend).
 */
import { useEffect } from 'react';

/**
 * Éléments qui reçoivent une apparition au scroll :
 *  - ceux marqués explicitement par l'attribut data-reveal (pour plus tard) ;
 *  - l'ensemble des sections de la page (effet léger, sans toucher au HTML).
 */
const REVEAL_TARGETS = '[data-reveal], main > section';

/** Le visiteur a-t-il demandé à réduire les animations ? */
function prefereMoinsDeMouvement() {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Démarre les animations et renvoie une fonction de nettoyage.
 * À appeler une seule fois, après le montage de l'application.
 */
export function initSiteAnimations() {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const Lenis = window.Lenis;
  const nettoyages = [];

  // Sans la base GSAP + ScrollTrigger : on ne fait rien (aucun contenu caché).
  if (!gsap || !ScrollTrigger) return () => {};

  // Respect du réglage « réduire les animations » du système.
  if (prefereMoinsDeMouvement()) return () => {};

  try {
    gsap.registerPlugin(ScrollTrigger);

    /* ------------------------------------------------------------------
       1) Scroll fluide (Lenis)
       Réglage volontairement sobre : Lenis ne lisse que la molette.
       Le défilement tactile (téléphone) reste le défilement natif, plus
       économe et plus fiable sur une connexion mobile limitée.
       Les zones qui défilent à l'intérieur d'une page (liste de commande,
       panneau gérant) portent l'attribut data-lenis-prevent : leur
       défilement interne continue donc de fonctionner normalement.
       ------------------------------------------------------------------ */
    let lenis = null;
    if (Lenis) {
      lenis = new Lenis({ duration: 1.1 });

      // Lenis est exposé sur window pour que les sections dépliables puissent
      // redemander un calcul de hauteur quand la page grandit ou rétrécit
      // (ouverture / fermeture d'un panneau).
      window.__lenis = lenis;

      // À chaque défilement Lenis, on prévient ScrollTrigger.
      const majScrollTrigger = () => ScrollTrigger.update();
      lenis.on('scroll', majScrollTrigger);

      // Lenis avance sur la boucle d'animation de GSAP (une seule boucle = fluide).
      const boucleLenis = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(boucleLenis);
      gsap.ticker.lagSmoothing(0);

      nettoyages.push(() => {
        gsap.ticker.remove(boucleLenis);
        gsap.ticker.lagSmoothing(500, 33);
        window.__lenis = null;
        lenis.destroy();
      });

      /* Les liens du menu (#menu, #reserve…) défilent en douceur et
         s'arrêtent sous la barre de navigation collante (80 px) + marge. */
      const clicSurAncre = (evenement) => {
        const lien =
          evenement.target instanceof Element
            ? evenement.target.closest('a[href^="#"]')
            : null;
        if (!lien) return;

        const ancre = lien.getAttribute('href');
        if (!ancre || ancre.length < 2) return;

        const cible = document.querySelector(ancre);
        if (!cible) return;

        evenement.preventDefault();
        lenis.scrollTo(cible, { offset: -96, duration: 1.1 });
      };

      document.addEventListener('click', clicSurAncre);
      nettoyages.push(() => document.removeEventListener('click', clicSurAncre));
    }

    /* ------------------------------------------------------------------
       2) Apparitions au scroll
       `once: true`  : l'effet ne se joue qu'une fois, jamais en revenant.
       `clearProps`  : après l'animation, on retire les styles en ligne posés
                       par GSAP. C'est important : une transformation laissée
                       sur une section casserait le positionnement des
                       fenêtres modales (position: fixed) qu'elle contient.

       Sécurité anti-page-blanche : on n'anime QUE les blocs situés sous la
       ligne de flottaison au démarrage. Si un visiteur arrive directement
       sur une ancre (exemple « /#contact »), les sections déjà franchies
       restent visibles et ne peuvent jamais rester vides.
       ------------------------------------------------------------------ */
    gsap.utils.toArray(REVEAL_TARGETS).forEach((element) => {
      const positionHaut = element.getBoundingClientRect().top;
      if (positionHaut <= window.innerHeight * 0.85) return;

      gsap.from(element, {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: element,
          start: 'top 85%',
          once: true
        }
      });
    });

    // Les images et les polices modifient les hauteurs : on recalcule après
    // le chargement complet de la page pour éviter des déclenchements trop tôt.
    const recalculer = () => ScrollTrigger.refresh();
    window.addEventListener('load', recalculer);
    nettoyages.push(() => window.removeEventListener('load', recalculer));
    nettoyages.push(() => ScrollTrigger.getAll().forEach((t) => t.kill()));
  } catch (erreur) {
    // En cas de problème, on remet tout le contenu visible et on s'arrête.
    try {
      gsap.set(REVEAL_TARGETS, { clearProps: 'all' });
    } catch (ignoré) {
      /* rien à faire */
    }
    return () => {};
  }

  return () => {
    nettoyages.forEach((nettoyer) => {
      try {
        nettoyer();
      } catch (ignoré) {
        /* un nettoyage qui échoue ne doit pas bloquer les autres */
      }
    });
  };
}

/** Crochet React : démarre les animations au montage, les arrête au démontage. */
export function useSiteAnimations() {
  useEffect(() => {
    const nettoyer = initSiteAnimations();
    return nettoyer;
  }, []);
}
