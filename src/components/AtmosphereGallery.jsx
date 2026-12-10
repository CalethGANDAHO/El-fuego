import React, { useState } from 'react';
import { X, SunMoon } from 'lucide-react';
import GalleryAccordion from './GalleryAccordion';
import BeforeAfterSlider from './BeforeAfterSlider';
import { useSiteContent } from '../context/SiteContentContext';
import { AccordionGroup } from './Collapsible/AccordionGroup';
import AccordionItem from './Collapsible/AccordionItem';

export default function AtmosphereGallery() {
  const [selectedImage, setSelectedImage] = useState(null);
  const { settings } = useSiteContent();
  const galleryImages = settings.gallery || [];

  return (
    <section id="galerie" className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8">
      <div className="text-center max-w-3xl mx-auto mb-14">
        <span className="text-xs font-bold uppercase tracking-widest text-primary">L'Atmosphère</span>
        <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-extrabold text-foreground">Galerie Ambiance</h2>
        <p className="mt-3 text-muted-foreground text-base">
          Terrasse en bois chaleureusement illuminée le soir, salle climatisée et comptoir à cocktails.
        </p>
      </div>

      {/* PHASE 2 : galerie en accordéon (remplace l'ancienne grille).
          Un clic ouvre la même visionneuse plein écran qu'avant. */}
      <GalleryAccordion images={galleryImages} onOpen={setSelectedImage} />

      {/* PHASE 7 : le comparateur jour / nuit devient un panneau dépliable.
          Le titre et la description sont repris tels quels depuis la version
          précédente de cette section. Aucun sur-titre n'est inventé. */}
      <div className="mt-16">
        <AccordionGroup>
          <AccordionItem
            id="jour-nuit"
            title="Le même lieu, du jour à la nuit"
            description="Faites glisser la poignée pour comparer la terrasse en journée et la devanture illuminée le soir."
            icon={SunMoon}
            niveauTitre={2}
          >
        <BeforeAfterSlider
          imageAvant="/images/facade_jeep.jpg"
          imageApres="/images/facade_night.jpg"
          titreAvant="De jour"
          titreApres="Le soir"
          altAvant="Terrasse en bois El Fuego à Cotonou en journée, avec la Jeep décorative"
          altApres="Facade du restaurant El Fuego illuminée à Cotonou le soir"
        />

        {/* TODO IMAGE : une deuxième comparaison est prévue (salle de jour /
            salle illuminée le soir). Les deux photos correspondantes n'existent
            pas encore. Déposez-les dans public/images (par exemple
            interior_day.jpg et interior_night.jpg), puis dupliquez le bloc
            <BeforeAfterSlider> ci-dessus en remplaçant les noms de fichiers.
            Rien n'a été inventé à la place. */}
          </AccordionItem>
        </AccordionGroup>
      </div>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in"
        >
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-6 right-6 flex size-10 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/40 transition-colors"
          >
            <X className="size-6" />
          </button>
          <img
            src={selectedImage.image}
            alt={selectedImage.title}
            className="max-h-[85vh] max-w-[90vw] rounded-2xl shadow-2xl object-contain animate-rise"
          />
        </div>
      )}
    </section>
  );
}
