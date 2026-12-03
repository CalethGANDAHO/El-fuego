import React, { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import { useSiteContent } from '../../context/SiteContentContext';

export default function ContactsHoursTab() {
  const { settings, updateSettings } = useSiteContent();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const updateSection = (section, field, value) => {
    setForm(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      await updateSettings(form);
      setFeedback({ type: 'success', text: 'Coordonnées, e-mail et horaires enregistrés en direct !' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Erreur lors de la sauvegarde.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {feedback.text && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === 'error'
              ? 'border-red-500/40 bg-red-500/10 text-red-400'
              : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Identité */}
      <div className="rounded-2xl border border-border bg-background/50 p-5 space-y-4">
        <h3 className="font-serif text-base font-bold text-foreground">Identité du restaurant</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-muted-foreground mb-1">Nom complet</label>
            <input
              type="text"
              value={form.identity.name}
              onChange={e => updateSection('identity', 'name', e.target.value)}
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-muted-foreground mb-1">Sous-titre / Quartier (Navbar)</label>
            <input
              type="text"
              value={form.identity.locationBadge}
              onChange={e => updateSection('identity', 'locationBadge', e.target.value)}
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-muted-foreground mb-1">Slogan</label>
            <input
              type="text"
              value={form.identity.tagline}
              onChange={e => updateSection('identity', 'tagline', e.target.value)}
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-muted-foreground mb-1">Type d'établissement</label>
            <input
              type="text"
              value={form.identity.type}
              onChange={e => updateSection('identity', 'type', e.target.value)}
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold text-muted-foreground mb-1">Adresse physique</label>
            <input
              type="text"
              value={form.identity.address}
              onChange={e => updateSection('identity', 'address', e.target.value)}
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Contacts & Mails */}
      <div className="rounded-2xl border border-border bg-background/50 p-5 space-y-4">
        <h3 className="font-serif text-base font-bold text-foreground">Mails, Téléphone & Réseaux</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-muted-foreground mb-1">
              Adresse e-mail de contact (affichée aux clients)
            </label>
            <input
              type="email"
              value={form.contact.email || ''}
              onChange={e => updateSection('contact', 'email', e.target.value)}
              placeholder="contact@elfuego-cotonou.com"
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-muted-foreground mb-1">Téléphone affiché</label>
            <input
              type="text"
              value={form.contact.phoneFormatted}
              onChange={e => updateSection('contact', 'phoneFormatted', e.target.value)}
              placeholder="+229 01 59 29 02 29"
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-muted-foreground mb-1">
              Numéro WhatsApp (sans + ni espaces)
            </label>
            <input
              type="text"
              value={form.contact.whatsappNumber}
              onChange={e => updateSection('contact', 'whatsappNumber', e.target.value)}
              placeholder="2290159290229"
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-muted-foreground mb-1">Lien Instagram</label>
            <input
              type="url"
              value={form.contact.instagramUrl || ''}
              onChange={e => updateSection('contact', 'instagramUrl', e.target.value)}
              placeholder="https://instagram.com/..."
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold text-muted-foreground mb-1">Lien Google Maps (Itinéraire GPS)</label>
            <input
              type="url"
              value={form.contact.mapsUrl}
              onChange={e => updateSection('contact', 'mapsUrl', e.target.value)}
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Horaires */}
      <div className="rounded-2xl border border-border bg-background/50 p-5 space-y-4">
        <h3 className="font-serif text-base font-bold text-foreground">Horaires d'ouverture</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-muted-foreground mb-1">Texte Lundi – Vendredi</label>
            <input
              type="text"
              value={form.hours.weekdaysLabel}
              onChange={e => updateSection('hours', 'weekdaysLabel', e.target.value)}
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-muted-foreground mb-1">Texte Samedi – Dimanche</label>
            <input
              type="text"
              value={form.hours.weekendsLabel}
              onChange={e => updateSection('hours', 'weekendsLabel', e.target.value)}
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-muted-foreground mb-1">Heure d'ouverture (badge en direct)</label>
            <input
              type="number"
              min="0"
              max="23"
              value={form.hours.openHour ?? 9}
              onChange={e => updateSection('hours', 'openHour', Number(e.target.value))}
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-muted-foreground mb-1">Fermeture semaine (badge en direct)</label>
            <input
              type="text"
              value={form.hours.weekdayCloseLabel}
              onChange={e => updateSection('hours', 'weekdayCloseLabel', e.target.value)}
              placeholder="minuit"
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-xs font-bold text-white shadow-lg hover:bg-primary-hover disabled:opacity-60"
        >
          <Check className="size-4" /> {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
        </button>
      </div>
    </form>
  );
}
