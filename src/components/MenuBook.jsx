import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { useLanguage } from '../context/LanguageContext';

/**
 * PHASE 5 — La carte en livre 3D.
 *
 * Une page par catégorie du menu, empilées en perspective : tourner une page
 * fait glisser la pile. Le contenu (plats, descriptions, prix, photos) vient
 * entièrement du menu réel du site — rien n'est inventé.
 *
 * Cette section est NOUVELLE (elle vient après la grille du menu, qui reste
 * inchangée) : le parcours habituel du visiteur n'est pas modifié.
 *
 * Navigation : flèches, points, et flèches du clavier.
 */
export default function MenuBook() {
  const { menuItems, menuCategories, settings } = useSiteContent();
  const { t } = useLanguage();
  const [indexActif, setIndexActif] = useState(0);

  const pages = useMemo(
    () =>
      menuCategories
        .filter((categorie) => categorie.id !== 'all')
        .map((categorie) => ({
          ...categorie,
          plats: menuItems.filter(
            (plat) =>
              plat.available !== false &&
              plat.show_in_menu !== false &&
              plat.category === categorie.id
          )
        }))
        .filter((page) => page.plats.length > 0),
    [menuItems, menuCategories]
  );

  const total = pages.length;
  const afficherPrix = settings.hero?.showPrices !== false;

  if (total === 0) return null;

  const precedent = () => setIndexActif((actuel) => (actuel - 1 + total) % total);
  const suivant = () => setIndexActif((actuel) => (actuel + 1) % total);

  const auClavier = (evenement) => {
    if (evenement.key === 'ArrowLeft') precedent();
    if (evenement.key === 'ArrowRight') suivant();
  };

  /** Position d'une page dans la pile 3D par rapport à la page affichée. */
  const etatDeLaPage = (position) => {
    const ecart = ((position - indexActif) % total + total) % total;
    if (ecart === 0) return 'actif';
    if (ecart === 1) return 'suivant';
    if (ecart === total - 1) return 'precedent';
    return 'derriere';
  };

  return (
    <section id="carte-livre" className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <span className="text-xs font-bold uppercase tracking-widest text-primary">
          Feuilleter
        </span>
        <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-extrabold text-foreground">
          La carte en livre
        </h2>
        <p className="mt-3 text-muted-foreground text-base">
          Parcourez la carte catégorie par catégorie, comme un livre.
        </p>
      </div>

      <div className="livre" tabIndex={0} onKeyDown={auClavier} aria-label="Carte du restaurant en livre">
        <div className="livre__pile">
          {pages.map((page, position) => {
            const etat = etatDeLaPage(position);
            return (
              <article key={page.id} className={`livre__page livre__page--${etat}`} aria-hidden={etat !== 'actif'}>
                <div className="livre__entete">
                  <h3 className="livre__categorie">{page.label}</h3>
                  <span className="livre__compteur">
                    {position + 1} / {total}
                  </span>
                </div>

                <ul className="livre__liste" data-lenis-prevent>
                  {page.plats.map((plat) => (
                    <li key={plat.id} className="livre__plat">
                      {plat.image && (
                        <img
                          src={plat.image}
                          alt={plat.name}
                          className="livre__photo"
                          loading="lazy"
                          decoding="async"
                        />
                      )}
                      <div className="livre__texte">
                        <span className="livre__nom">{plat.name}</span>
                        {plat.description && (
                          <span className="livre__description">{plat.description}</span>
                        )}
                      </div>
                      {afficherPrix && plat.price && (
                        <span className="livre__prix">{plat.price}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <div className="livre__commandes">
          <button
            type="button"
            onClick={precedent}
            className="livre__fleche"
            aria-label="Catégorie précédente"
          >
            <ChevronLeft className="size-5" />
          </button>

          <div className="flex items-center gap-2">
            {pages.map((page, position) => (
              <button
                key={page.id}
                type="button"
                onClick={() => setIndexActif(position)}
                aria-label={`Aller à la catégorie ${page.label}`}
                aria-current={position === indexActif}
                className={`livre__point${position === indexActif ? ' est-actif' : ''}`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={suivant}
            className="livre__fleche"
            aria-label="Catégorie suivante"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          {t('menuDetailsBtn')} : touchez un plat dans la carte ci-dessus pour voir tous ses ingrédients.
        </p>
      </div>
    </section>
  );
}
