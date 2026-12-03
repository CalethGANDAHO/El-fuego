import React, { useState } from 'react';
import { UtensilsCrossed, Phone, Image as ImageIcon, CalendarCheck, AlertTriangle, Video } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import MenuManagerTab from './MenuManagerTab';
import ContactsHoursTab from './ContactsHoursTab';
import HeroGalleryTab from './HeroGalleryTab';
import ReservationsTab from './ReservationsTab';
import VideosManagerTab from './VideosManagerTab';

const TABS = [
  { id: 'menu', label: 'Menu & Prix', icon: UtensilsCrossed },
  { id: 'contacts', label: 'Contacts, Mails & Horaires', icon: Phone },
  { id: 'accueil', label: 'Accueil & Images', icon: ImageIcon },
  { id: 'videos', label: 'Vidéos', icon: Video },
  { id: 'reservations', label: 'Réservations VIP', icon: CalendarCheck }
];

export default function AdminDashboardView() {
  const [activeTab, setActiveTab] = useState('menu');

  return (
    <div className="space-y-6">
      {!isSupabaseConfigured && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-300">
          <AlertTriangle className="size-4 shrink-0 mt-0.5 text-amber-400" />
          <div>
            <strong className="block text-amber-200 mb-0.5">
              Mode Aperçu Local (Supabase non encore connecté)
            </strong>
            <span>
              Vos modifications sont enregistrées sur cet appareil pour tester l'interface. Connectez Supabase
              pour que vos changements apparaissent instantanément chez tous vos clients.
            </span>
          </div>
        </div>
      )}

      {/* Navigation par onglets */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-4">
        {TABS.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                isActive
                  ? 'bg-primary text-white shadow-lg shadow-primary/30'
                  : 'bg-secondary/70 text-muted-foreground hover:text-foreground border border-border'
              }`}
            >
              <Icon className="size-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Contenu de l'onglet actif */}
      {activeTab === 'menu' && <MenuManagerTab />}
      {activeTab === 'contacts' && <ContactsHoursTab />}
      {activeTab === 'accueil' && <HeroGalleryTab />}
      {activeTab === 'videos' && <VideosManagerTab />}
      {activeTab === 'reservations' && <ReservationsTab />}
    </div>
  );
}
