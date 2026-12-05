import React from 'react';
import { MessageSquare } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../data/restaurant.config';

export default function ReviewsSection() {
  return (
    <section id="avis" className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8">
      <div className="text-center max-w-3xl mx-auto mb-14">
        <span className="text-xs font-bold uppercase tracking-widest text-primary">Avis Google Maps</span>
        <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-extrabold text-foreground">Les avis de nos clients</h2>
        <p className="mt-4 text-muted-foreground">
          Consultez les avis et la note actuels directement sur Google Maps.
        </p>
      </div>
      <div className="text-center">
        <a
          href={RESTAURANT_CONFIG.contact.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-xs font-semibold text-foreground hover:border-primary transition-all"
        >
          <MessageSquare className="size-3.5 text-primary" /> Voir tous les avis sur Google Maps &rarr;
        </a>
      </div>
    </section>
  );
}
