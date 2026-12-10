import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { VibeProvider } from './context/VibeContext';
import { LanguageProvider } from './context/LanguageContext';
import { SiteContentProvider } from './context/SiteContentContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TwoBrands from './components/TwoBrands';
import Menu from './components/Menu';
import OrderSection from './components/OrderSection';
import ReservationSection from './components/Reservation/ReservationSection';
import VideosSection from './components/VideosSection';
import AtmosphereGallery from './components/AtmosphereGallery';
import ReviewsSection from './components/ReviewsSection';
import Features from './components/Features';
import LocationAccess from './components/LocationAccess';
import Footer from './components/Footer';
import MobileBottomNav from './components/MobileBottomNav';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import Marquee from './components/Marquee';
import TableBuilder from './components/TableBuilder';
import RotatingPlate from './components/RotatingPlate';
import MenuBook from './components/MenuBook';
import IntroLoader from './components/IntroLoader';
import { useSiteAnimations } from './lib/animations';
import { useAccordionAnchors } from './components/Collapsible/AccordionGroup';

const AdminModal = lazy(() => import('./components/AdminDashboard/AdminModal'));

export default function App() {
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [preselectedDish, setPreselectedDish] = useState(null);
  // PHASE 4bis : la carte en images reste masquée tant que le visiteur n'a pas
  // cliqué sur « Voir plus », au centre du plateau tournant. Cela évite
  // d'afficher deux fois les mêmes plats sur la même page.
  const [menuOuvert, setMenuOuvert] = useState(false);
  const premierRendu = useRef(true);

  // PHASE 1 : scroll fluide (Lenis) + apparitions des sections au scroll.
  useSiteAnimations();

  // Sections dépliables : les liens (navigation, barre mobile, Hero) et le hash
  // de l'URL ouvrent le bon panneau avant le défilement vers sa section.
  useAccordionAnchors();

  // Après un clic sur « Voir plus », la page s'allonge : on recale les
  // positions d'animation, puis on amène le visiteur sur la bonne section.
  // On ne défile jamais au premier affichage de la page.
  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }
    window.ScrollTrigger?.refresh?.();
    const cible = document.getElementById(menuOuvert ? 'menu' : 'plateau');
    if (cible) cible.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [menuOuvert]);

  // Les liens de navigation « Menu » (barre du haut, barre mobile) doivent
  // aussi ouvrir la carte : sinon ils pointeraient vers une section masquée.
  useEffect(() => {
    const ouvrirSiLienMenu = (evenement) => {
      const lien =
        evenement.target instanceof Element
          ? evenement.target.closest('a[href="#menu"]')
          : null;
      if (lien) setMenuOuvert(true);
    };
    document.addEventListener('click', ouvrirSiLienMenu);
    return () => document.removeEventListener('click', ouvrirSiLienMenu);
  }, []);

  const handleSelectDishForReservation = (dish) => {
    setPreselectedDish(dish);
    const el = document.getElementById('reserve');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <LanguageProvider>
      <SiteContentProvider>
        <VibeProvider>
          <div className="min-h-screen overflow-x-hidden bg-background text-foreground transition-colors duration-400">
          {/* Écran d'introduction (Phase 5) — se retire tout seul, jamais bloquant */}
          <IntroLoader />

          {/* Navigation avec Mode Jour/Nuit & Multilingue (FR, EN, YO) */}
          <Navbar onOpenAdmin={() => setIsAdminOpen(true)} />

          <main>
            {/* 1. Hero plein écran avec photo 3D vivante */}
            <Hero />

            {/* 1bis. Plateau tournant piloté par le scroll (Phase 4).
                Son bouton central « Voir plus » révèle la carte en images. */}
            <RotatingPlate
              ouvert={menuOuvert}
              onToggle={() => setMenuOuvert((precedent) => !precedent)}
            />

            {/* 2. Présentation des 2 enseignes (El Fuego & Exoti'K) */}
            <TwoBrands />

            {/* 2bis. Bandeau défilant (Phase 1) */}
            <Marquee />

            {/* 3. Menu avec cartes 3D interactives.
                Affiché seulement après un clic sur « Voir plus » du plateau. */}
            {menuOuvert && (
              <Menu onSelectDishForReservation={handleSelectDishForReservation} />
            )}

            {/* 3bis. Carte en livre 3D (Phase 5) — section nouvelle, le menu ci-dessus reste inchangé */}
            <MenuBook />

            {/* 4. Bon de commande en direct WhatsApp */}
            <OrderSection />

            {/* 5. Module de réservation simplifié avec redirection WhatsApp */}
            <ReservationSection preselectedDish={preselectedDish} />

            {/* 5bis. Compose ta table (Phase 3) : illustration + demande WhatsApp */}
            <TableBuilder />

            {/* 6. Vidéos en direct des cuisines */}
            <VideosSection />

            {/* 7. Galerie photos de l'ambiance avec 3D Tilt */}
            <AtmosphereGallery />

            {/* 8. Lien vers les avis Google Maps */}
            <ReviewsSection />

            {/* 9. Atouts & Caractéristiques */}
            <Features />

            {/* 10. Horaires & Carte interactive Google Maps */}
            <LocationAccess />

            {/* 10bis. Bandeau défilant en contour (Phase 1) */}
            <Marquee variant="outline" reverse />
          </main>

          {/* Pied de page */}
          <Footer />

          {/* Barre fixe mobile ergonomique */}
          <MobileBottomNav />

          {/* Bouton WhatsApp flottant */}
          <FloatingWhatsApp />

          {/* Modale d'administration restaurateur protégée */}
          <Suspense fallback={null}>
            <AdminModal isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} />
          </Suspense>
          </div>
        </VibeProvider>
      </SiteContentProvider>
    </LanguageProvider>
  );
}
