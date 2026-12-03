import React, { useState, useEffect } from 'react';
import { Play, X } from 'lucide-react';
import InstagramIcon from './icons/InstagramIcon';
import { useLanguage } from '../context/LanguageContext';
import { useSiteContent } from '../context/SiteContentContext';

/**
 * Mur de Reels (format vertical 9/16) : seules les vidéos marquées « visible »
 * par le gérant sont affichées. Les vidéos ne se chargent qu'au clic : le
 * parcours utilisateur reste court et la bande passante n'est consommée que si
 * le visiteur regarde une vidéo.
 */
export default function VideosSection() {
  const { t } = useLanguage();
  const { settings } = useSiteContent();
  const instagramUrl = settings?.contact?.instagramUrl || 'https://instagram.com';

  // Catalogue complet géré par le gérant ; on n'affiche que les vidéos activées
  const VIDEOS = (settings?.videos || []).filter((video) => video.visible);

  // Index de la vidéo ouverte dans la fenêtre, ou null si fermée
  const [activeVideo, setActiveVideo] = useState(null);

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
        {VIDEOS.map((video, index) => (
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

      {/* Renvoi vers la collection complète sur Instagram : le site ne s'allonge pas */}
      <div className="mt-10 flex justify-center">
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-lg shadow-primary/30 transition duration-300 hover:scale-[1.03]"
        >
          <InstagramIcon className="size-4" />
          <span>{t('videosMore')}</span>
        </a>
      </div>

      {/* Fenêtre de lecture : le lecteur n'est créé qu'à l'ouverture */}
      {activeVideo !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={VIDEOS[activeVideo].title}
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
              key={VIDEOS[activeVideo].src}
              src={VIDEOS[activeVideo].src}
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
