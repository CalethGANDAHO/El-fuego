import React, { useState, useEffect } from 'react';
import { Play, X, ChevronDown, ChevronUp } from 'lucide-react';
import InstagramIcon from './icons/InstagramIcon';
import { useLanguage } from '../context/LanguageContext';
import { useSiteContent } from '../context/SiteContentContext';

/**
 * Mur de Reels (format vertical 9/16).
 * Par défaut, seules les vidéos activées par le gérant sont affichées.
 * Le bouton « Voir plus » révèle tout le catalogue, « Voir moins » referme.
 * Les vidéos ne se chargent qu'au clic : le parcours utilisateur reste court
 * et la bande passante n'est consommée que si le visiteur regarde une vidéo.
 */
export default function VideosSection() {
  const { t } = useLanguage();
  const { settings } = useSiteContent();
  const instagramUrl = settings?.contact?.instagramUrl || 'https://instagram.com';
  const tiktokUrl = 'https://www.tiktok.com/@e.l.fuego?is_from_webapp=1&sender_device=pc';

  // Catalogue complet ; par défaut on n'affiche que la sélection du gérant
  const allVideos = settings?.videos || [];
  const curatedVideos = allVideos.filter((video) => video.visible);
  const hasMore = allVideos.length > curatedVideos.length;

  // Affiche tout le catalogue ou seulement la sélection du gérant
  const [showAll, setShowAll] = useState(false);
  const displayedVideos = showAll ? allVideos : curatedVideos;

  // Index de la vidéo ouverte dans la fenêtre, ou null si fermée
  const [activeVideo, setActiveVideo] = useState(null);

  // Bascule la liste complète et referme la fenêtre pour éviter tout décalage
  const toggleShowAll = () => {
    setActiveVideo(null);
    setShowAll((value) => !value);
  };

  // Fermeture de la fenêtre vidéo : touche Échap + blocage du défilement de fond
  useEffect(() => {
    if (activeVideo === null) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setActiveVideo(null);
    };

    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [activeVideo]);

  return (
    <section id="videos" className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <span className="text-xs font-bold uppercase tracking-widest text-primary">{t('videosEyebrow')}</span>
        <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-extrabold text-foreground">{t('videosTitle')}</h2>
        <p className="mt-3 text-muted-foreground text-base">{t('videosDesc')}</p>
      </div>

      {/* Carrousel horizontal « mur de Reels » : défilement par cartes, vidéo lancée uniquement au clic */}
      <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:gap-5 sm:px-0">
        {displayedVideos.map((video, index) => (
          <button
            key={video.src}
            type="button"
            onClick={() => setActiveVideo(index)}
            aria-label={video.title}
            className="group relative aspect-[9/16] w-[220px] shrink-0 snap-center overflow-hidden rounded-2xl border border-border bg-black sm:w-[250px]"
          >
            {/* Aperçu léger : seule l'image de prévisualisation est chargée */}
            <video
              src={video.src}
              muted
              playsInline
              preload="metadata"
              tabIndex={-1}
              className="pointer-events-none absolute inset-0 size-full object-cover opacity-90 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
            />

            {/* Voile dégradé pour la lisibilité du titre */}
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

            {/* Bouton de lecture très visible */}
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-primary/90 text-white shadow-lg shadow-primary/40 transition duration-300 group-hover:scale-110">
                <Play className="size-6 translate-x-0.5 fill-current" />
              </span>
            </span>

            <span className="pointer-events-none absolute bottom-3 left-3 right-3 text-left font-serif text-sm font-bold text-white drop-shadow">
              {video.title}
            </span>
          </button>
        ))}
      </div>

      {/* Actions : révéler le catalogue et suivre El Fuego sur les réseaux */}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        {hasMore && (
          <button
            type="button"
            onClick={toggleShowAll}
            aria-expanded={showAll}
            className="inline-flex items-center gap-2 rounded-full border border-primary px-6 py-3 text-sm font-bold text-primary transition duration-300 hover:bg-primary/10"
          >
            {showAll ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
            <span>{showAll ? t('videosShowLess') : t('videosMore')}</span>
          </button>
        )}

        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-lg shadow-primary/30 transition duration-300 hover:scale-[1.03]"
        >
          <InstagramIcon className="size-4" />
          <span>{t('videosInstagram')}</span>
        </a>

        <a
          href={tiktokUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-bold text-foreground shadow-lg transition duration-300 hover:scale-[1.03] hover:bg-muted"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current">
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.36V2h-3.4v13.67a2.9 2.9 0 0 1-2.9 2.9 2.9 2.9 0 1 1 2.9-2.9c0-.22-.03-.43-.07-.63V11.6a6.3 6.3 0 1 0 3.47 5.63V9.7a8.2 8.2 0 0 0 4.8 1.54V7.85a4.8 4.8 0 0 1-1.03-.16Z" />
          </svg>
          <span>{t('videosTikTok')}</span>
        </a>
      </div>

      {/* Fenêtre de lecture : le lecteur n'est créé qu'à l'ouverture */}
      {activeVideo !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={displayedVideos[activeVideo].title}
          onClick={() => setActiveVideo(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setActiveVideo(null)}
            aria-label={t('videosClose')}
            className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <X className="size-5" />
          </button>

          <div className="relative w-full max-w-[420px]" onClick={(event) => event.stopPropagation()}>
            <video
              key={displayedVideos[activeVideo].src}
              src={displayedVideos[activeVideo].src}
              controls
              autoPlay
              playsInline
              className="aspect-[9/16] max-h-[85vh] w-full rounded-2xl bg-black object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
