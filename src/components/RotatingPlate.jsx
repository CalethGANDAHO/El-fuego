import React, { useEffect, useMemo, useRef } from 'react';
import { useSiteContent } from '../context/SiteContentContext';

/**
 * PHASE 4 — Plateau tournant piloté par le scroll.
 *
 * Une roue de plats réels : les photos et les noms sont ceux du menu du site,
 * découpés en médaillons ronds. Rien n'est inventé, et aucune image
 * détourée n'est nécessaire.
 *
 * La rotation suit la position de défilement (GSAP ScrollTrigger). Chaque
 * médaillon est contre-tourné pour que le plat et son nom restent bien
 * droits quel que soit l'angle.
 *
 * Si GSAP n'est pas disponible ou si le visiteur a demandé moins
 * d'animations, la roue s'affiche simplement à l'arrêt : tout reste lisible.
 */
export default function RotatingPlate() {
  const { menuItems } = useSiteContent();
  const sectionRef = useRef(null);
  const disqueRef = useRef(null);

  /* On prend les plats réellement affichés au menu, avec une photo. */
  const plats = useMemo(() => {
    return menuItems
      .filter((item) => item.available !== false && item.show_in_menu !== false && item.image)
      .slice(0, 8);
  }, [menuItems]);

  useEffect(() => {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const disque = disqueRef.current;
    const section = sectionRef.current;

    if (!gsap || !ScrollTrigger || !disque || !section) return () => {};
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return () => {};

    try {
      gsap.registerPlugin(ScrollTrigger);
      /* On anime une variable CSS : la rotation reste ainsi entièrement
         décrite en CSS et chaque médaillon peut se contre-tourner. */
      const animation = gsap.fromTo(
        disque,
        { '--rotation': -45 },
        {
          '--rotation': 90,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6
          }
        }
      );

      return () => {
        animation.scrollTrigger?.kill();
        animation.kill();
      };
    } catch (erreur) {
      return () => {};
    }
  }, [plats.length]);

  if (plats.length === 0) return null;

  return (
    <section id="plateau" ref={sectionRef} className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <span className="text-xs font-bold uppercase tracking-widest text-primary">
          Notre signature
        </span>
        <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-extrabold text-foreground">
          Le plateau tournant
        </h2>
        <p className="mt-3 text-muted-foreground text-base">
          Faites défiler : le plateau tourne et présente les plats qui font la réputation
          d'El Fuego &amp; Exoti'K.
        </p>
      </div>

      <div className="plateau">
        <div
          className="plateau__disque"
          ref={disqueRef}
          style={{ '--total': plats.length }}
        >
          {plats.map((plat, index) => (
            <div
              key={plat.id}
              className="plateau__emplacement"
              style={{ '--angle': (360 / plats.length) * index }}
            >
              <div className="plateau__contenu">
                <span className="plateau__medaillon">
                  <img src={plat.image} alt={plat.name} loading="lazy" decoding="async" draggable="false" />
                </span>
                <span className="plateau__nom">{plat.name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-10 text-center text-xs text-muted-foreground">
        La carte complète et les prix se trouvent dans la section Menu.
      </p>
    </section>
  );
}
