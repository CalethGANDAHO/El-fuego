import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';
import { panneauDepuisAncre, ouvrirPanneau } from './accordionStore';

/**
 * SECTIONS DÉPLIABLES · Groupe (accordéon).
 *
 * Les trois sections concernées sont éloignées les unes des autres : on utilise
 * donc un groupe par section. Le mode est exclusif : dans un groupe, un seul
 * panneau peut être ouvert à la fois.
 *
 * Le composant ne crée AUCUN élément dans la page (il ne rend qu'un contexte) :
 * la mise en page existante n'est pas déplacée.
 */

const AccordionContexte = createContext({
  ouvertId: null,
  basculer: () => {},
  ouvrir: () => {}
});

export function AccordionGroup({ children }) {
  // Au chargement, tous les panneaux sont fermés. Si un lien ou le hash de
  // l'URL cible l'un d'eux, il s'ouvre via le bus (voir AccordionItem).
  const [ouvertId, setOuvertId] = useState(null);

  /** Clic sur l'en-tête : on ouvre, ou on referme si c'était déjà ouvert. */
  const basculer = useCallback((id) => {
    setOuvertId((precedent) => (precedent === id ? null : id));
  }, []);

  /** Ouverture demandée de l'extérieur (lien, hash…) : jamais de fermeture. */
  const ouvrir = useCallback((id) => {
    setOuvertId((precedent) => (precedent === id ? precedent : id));
  }, []);

  const valeur = useMemo(
    () => ({ ouvertId, basculer, ouvrir }),
    [ouvertId, basculer, ouvrir]
  );

  return (
    <AccordionContexte.Provider value={valeur}>{children}</AccordionContexte.Provider>
  );
}

export function useAccordion() {
  return useContext(AccordionContexte);
}

/**
 * À brancher UNE SEULE FOIS dans l'application.
 *
 * Écoute les clics sur les liens de la navigation (barre du haut, barre mobile,
 * boutons du Hero) et le hash de l'URL : chaque ancre connue ouvre le panneau
 * correspondant. Le défilement doux vers la section reste inchangé.
 */
export function useAccordionAnchors() {
  useEffect(() => {
    const ouvrirSelonHash = () => {
      const id = panneauDepuisAncre(window.location.hash);
      if (id) ouvrirPanneau(id);
    };

    const surClicLien = (evenement) => {
      const lien =
        evenement.target instanceof Element
          ? evenement.target.closest('a[href^="#"]')
          : null;
      if (!lien) return;
      const id = panneauDepuisAncre(lien.getAttribute('href'));
      if (id) ouvrirPanneau(id);
    };

    // Ouverture directe si l'on arrive sur une adresse du type « /#galerie ».
    ouvrirSelonHash();
    window.addEventListener('hashchange', ouvrirSelonHash);
    document.addEventListener('click', surClicLien);

    return () => {
      window.removeEventListener('hashchange', ouvrirSelonHash);
      document.removeEventListener('click', surClicLien);
    };
  }, []);
}
