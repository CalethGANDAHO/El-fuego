import React, { useCallback, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

/**
 * PHASE 2 — Curseur avant / après.
 *
 * On glisse la poignée pour révéler alternativement deux photos du même lieu.
 * Aucun serveur, aucune dépendance : le découpage se fait avec clip-path.
 *
 * Utilisable à la souris, au doigt et au clavier (curseur invisible mais
 * accessible avec la touche Tab).
 *
 * @param {string} imageAvant  photo de gauche
 * @param {string} imageApres  photo de droite
 * @param {string} titreAvant  étiquette de gauche
 * @param {string} titreApres  étiquette de droite
 * @param {string} altAvant    description de la photo de gauche
 * @param {string} altApres    description de la photo de droite
 * @param {string} hauteur     hauteur CSS du bloc
 */
export default function BeforeAfterSlider({
  imageAvant,
  imageApres,
  titreAvant = 'Avant',
  titreApres = 'Après',
  altAvant = '',
  altApres = '',
  hauteur = 'clamp(15rem, 42vw, 26rem)'
}) {
  const [position, setPosition] = useState(50);
  const conteneur = useRef(null);
  const enGlissement = useRef(false);

  /** Convertit la position du doigt / de la souris en pourcentage. */
  const positionDepuisX = useCallback((clientX) => {
    const element = conteneur.current;
    if (!element) return;
    const cadre = element.getBoundingClientRect();
    if (cadre.width === 0) return;
    const pourcentage = ((clientX - cadre.left) / cadre.width) * 100;
    setPosition(Math.max(0, Math.min(100, pourcentage)));
  }, []);

  const commencerGlissement = (evenement) => {
    enGlissement.current = true;
    if (evenement.currentTarget.setPointerCapture) {
      evenement.currentTarget.setPointerCapture(evenement.pointerId);
    }
    positionDepuisX(evenement.clientX);
  };

  const suivreGlissement = (evenement) => {
    if (!enGlissement.current) return;
    positionDepuisX(evenement.clientX);
  };

  const terminerGlissement = () => {
    enGlissement.current = false;
  };

  return (
    <div
      ref={conteneur}
      className="avant-apres"
      style={{ height: hauteur }}
      onPointerDown={commencerGlissement}
      onPointerMove={suivreGlissement}
      onPointerUp={terminerGlissement}
      onPointerCancel={terminerGlissement}
      onPointerLeave={terminerGlissement}
    >
      {/* Photo « après » visible en entier sous la photo « avant » */}
      <img
        src={imageApres}
        alt={altApres}
        className="avant-apres__image"
        loading="lazy"
        decoding="async"
        draggable="false"
      />

      {/* Photo « avant », découpée pour ne montrer que la partie gauche */}
      <div
        className="avant-apres__superposition"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={imageAvant}
          alt={altAvant}
          className="avant-apres__image"
          loading="lazy"
          decoding="async"
          draggable="false"
        />
      </div>

      <span className="avant-apres__etiquette avant-apres__etiquette--gauche">{titreAvant}</span>
      <span className="avant-apres__etiquette avant-apres__etiquette--droite">{titreApres}</span>

      <div className="avant-apres__poignee" style={{ left: `${position}%` }}>
        <span className="avant-apres__bouton" aria-hidden="true">
          <MoveHorizontal className="size-5" />
        </span>
      </div>

      {/* Même commande au clavier : invisible, mais utilisable avec Tab */}
      <input
        type="range"
        min="0"
        max="100"
        step="1"
        value={Math.round(position)}
        onChange={(evenement) => setPosition(Number(evenement.target.value))}
        className="avant-apres__clavier"
        aria-label="Comparer les photos avant et après"
      />
    </div>
  );
}
