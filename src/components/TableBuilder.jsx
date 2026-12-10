import React, { useMemo, useState } from 'react';
import { Users, Sun, Snowflake, Wine, Sparkles, Send, UtensilsCrossed } from 'lucide-react';
import { OCCASIONS } from '../lib/reservationService';
import { RESTAURANT_CONFIG } from '../data/restaurant.config';
import { useSiteContent } from '../context/SiteContentContext';
import { AccordionGroup } from './Collapsible/AccordionGroup';
import AccordionItem from './Collapsible/AccordionItem';

/**
 * PHASE 3 — Configurateur « Compose ta table ».
 *
 * Le visiteur choisit le nombre de personnes, l'espace souhaité, l'occasion
 * et quelques options : un petit plan de table s'ajuste aussitôt. Le bouton
 * final ouvre WhatsApp avec un message déjà rédigé. Il n'y a aucun serveur
 * et aucune réservation automatique.
 *
 * Tout le contenu vient du site lui-même :
 *   · les nombres de couverts et les occasions existent déjà dans le
 *     formulaires de réservation ;
 *   · les espaces (terrasse en bois, salle climatisée, bar & lounge)
 *     proviennent de la description de la galerie ;
 *   · les options reprennent les exemples déjà affichés dans le champ
 *     « Précisions » du formulaire (anniversaire, table calme, chaise bébé).
 * Rien n'a été inventé, et AUCUNE disponibilité n'est promise : la demande
 * précise qu'elle doit être confirmée par l'équipe.
 */

const ESPACES = [
  { id: 'terrasse', label: 'Terrasse en bois', Icône: Sun },
  { id: 'salle', label: 'Salle climatisée', Icône: Snowflake },
  { id: 'bar', label: 'Bar & lounge', Icône: Wine }
];

const OPTIONS = ['Anniversaire', 'Table calme', 'Chaise bébé'];
const COUVERTS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15];

export default function TableBuilder() {
  const { settings } = useSiteContent();

  const [personnes, setPersonnes] = useState(2);
  const [espace, setEspace] = useState('terrasse');
  const [occasion, setOccasion] = useState(OCCASIONS[0] || 'Dîner');
  const [options, setOptions] = useState([]);

  const basculerOption = (valeur) => {
    setOptions((precedent) =>
      precedent.includes(valeur)
        ? precedent.filter((item) => item !== valeur)
        : [...precedent, valeur]
    );
  };

  /* Positions des places autour de la table, calculées en cercle. */
  const places = useMemo(() => {
    const rayonTable = personnes <= 4 ? 44 : personnes <= 8 ? 48 : 52;
    const rayonPlaces = 68;
    const total = personnes;
    return {
      rayonTable,
      points: Array.from({ length: total }, (_, index) => {
        const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
        return {
          x: 100 + rayonPlaces * Math.cos(angle),
          y: 100 + rayonPlaces * Math.sin(angle)
        };
      })
    };
  }, [personnes]);

  const libelleEspace = ESPACES.find((item) => item.id === espace)?.label || '';

  /** Ouvre WhatsApp avec la demande déjà rédigée (aucun envoi automatique). */
  const envoyerSurWhatsApp = () => {
    const telephone =
      settings.contact?.whatsappNumber || RESTAURANT_CONFIG.contact.whatsappNumber;
    const adresse = settings.identity?.address || RESTAURANT_CONFIG.identity.address;

    const message =
      `🔥 *EL FUEGO & EXOTI’K — COMPOSE TA TABLE*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `👥 *Personnes :* ${personnes} couvert(s)\n` +
      `🪑 *Espace souhaité :* ${libelleEspace}\n` +
      `🎉 *Occasion :* ${occasion}\n` +
      (options.length > 0 ? `✨ *Options :* ${options.join(', ')}\n` : '') +
      `\n━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `⏳ *Demande à confirmer par le restaurant.*\n` +
      `Aucune table n'est bloquée automatiquement.\n` +
      `📍 ${adresse}\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `Merci de me confirmer si c'est possible.`;

    window.open(
      `https://wa.me/${telephone}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <section id="composer" className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8">
      {/* PHASE 7 : la section devient un panneau dépliable. Le sur-titre, le
          titre et la description sont repris tels quels depuis la version
          précédente. Toute la logique WhatsApp ci-dessus reste inchangée. */}
      <AccordionGroup>
        <AccordionItem
          id="composer"
          eyebrow="Votre table"
          title="Compose ta table"
          description="Choisissez la taille de votre tablée et l'ambiance souhaitée, puis envoyez votre demande directement sur WhatsApp."
          icon={UtensilsCrossed}
          niveauTitre={2}
        >
          <div className="glass grid grid-cols-1 lg:grid-cols-2 gap-10 rounded-[2.5rem] border border-primary/20 bg-background/90 p-6 sm:p-10 shadow-2xl">
        {/* Aperçu visuel du plan de table */}
        <div className="flex flex-col items-center justify-center">
          <svg
            viewBox="0 0 200 200"
            className="w-full max-w-[320px]"
            role="img"
            aria-label={`Table dressée pour ${personnes} personne(s)`}
          >
            {/* Assiettes / places */}
            {places.points.map((point, index) => (
              <circle
                key={index}
                cx={point.x}
                cy={point.y}
                r="8"
                fill="rgb(var(--primary))"
                opacity="0.9"
              />
            ))}
            {/* Table */}
            <circle cx="100" cy="100" r={places.rayonTable} fill="rgb(var(--secondary))" stroke="rgb(var(--primary))" strokeWidth="2" />
            <circle cx="100" cy="100" r={places.rayonTable * 0.62} fill="none" stroke="rgb(var(--border))" strokeDasharray="4 6" />
            <text
              x="100"
              y="94"
              textAnchor="middle"
              fill="rgb(var(--foreground))"
              fontSize="20"
              fontWeight="700"
            >
              {personnes}
            </text>
            <text
              x="100"
              y="112"
              textAnchor="middle"
              fill="rgb(var(--muted-foreground))"
              fontSize="9"
              letterSpacing="1"
            >
              COUVERT(S)
            </text>
          </svg>
          <p className="mt-5 text-center text-sm font-semibold text-muted-foreground">
            {libelleEspace} · {occasion}
          </p>
          <p className="mt-2 max-w-xs text-center text-xs text-muted-foreground">
            Ce plan est une simple illustration : il ne vérifie pas les tables déjà réservées.
          </p>
        </div>

        {/* Choix du visiteur */}
        <div className="space-y-7">
          <div>
            <span className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <Users className="size-4 text-primary" /> Nombre de personnes
            </span>
            <div className="grid grid-cols-5 gap-2">
              {COUVERTS.map((nombre) => (
                <button
                  key={nombre}
                  type="button"
                  onClick={() => setPersonnes(nombre)}
                  className={`rounded-2xl py-3 text-sm font-bold transition-all ${
                    personnes === nombre
                      ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-105'
                      : 'bg-card text-muted-foreground border border-border hover:border-primary/50'
                  }`}
                >
                  {nombre}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-3 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Espace souhaité
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {ESPACES.map(({ id, label, Icône }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setEspace(id)}
                  className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold transition-all ${
                    espace === id
                      ? 'bg-primary text-white shadow-lg shadow-primary/30'
                      : 'bg-card text-muted-foreground border border-border hover:border-primary/50'
                  }`}
                >
                  <Icône className="size-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="composer-occasion"
              className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground"
            >
              <Sparkles className="size-4 text-gold" /> Occasion
            </label>
            <select
              id="composer-occasion"
              value={occasion}
              onChange={(evenement) => setOccasion(evenement.target.value)}
              className="w-full rounded-2xl border border-border bg-card px-5 py-3.5 text-sm font-semibold text-foreground focus:border-primary focus:outline-none"
            >
              {OCCASIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="mb-3 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Options (facultatif)
            </span>
            <div className="flex flex-wrap gap-2">
              {OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => basculerOption(option)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                    options.includes(option)
                      ? 'bg-gold text-background'
                      : 'bg-card text-muted-foreground border border-border hover:border-gold/60'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={envoyerSurWhatsApp}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-8 py-4 text-sm font-bold text-white shadow-xl shadow-primary/30 transition-all hover:bg-primary-hover"
          >
            <Send className="size-4" />
            <span>Envoyer ma demande sur WhatsApp</span>
          </button>

          <p className="text-center text-xs text-muted-foreground">
            Votre demande est envoyée par WhatsApp. L'équipe vérifie les tables disponibles et vous
            répond : rien n'est confirmé automatiquement.
          </p>
        </div>
          </div>
        </AccordionItem>
      </AccordionGroup>
    </section>
  );
}
