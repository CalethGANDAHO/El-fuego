import React, { useState, useEffect } from 'react';
import { Check, Upload, Plus, Trash2, Image as ImageIcon } from 'lucide-react';
import { useSiteContent } from '../../context/SiteContentContext';
import { uploadRestaurantImage } from '../../lib/siteContentService';

export default function HeroGalleryTab() {
  const { settings, updateSettings } = useSiteContent();
  const [hero, setHero] = useState(settings.hero);
  const [gallery, setGallery] = useState(settings.gallery || []);
  const [saving, setSaving] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    setHero(settings.hero);
    setGallery(settings.gallery || []);
  }, [settings]);

  const notify = (text, type = 'success') => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: '', text: '' }), 4000);
  };

  const handleHeroImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingTarget('hero');
    try {
      const url = await uploadRestaurantImage(file, 'hero');
      setHero(prev => ({ ...prev, image: url }));
      notify("Photo d'accueil chargée ! Cliquez sur Enregistrer pour publier.");
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUploadingTarget('');
    }
  };

  const handleGalleryUpload = async (e, index) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingTarget(`gallery_${index}`);
    try {
      const url = await uploadRestaurantImage(file, 'gallery');
      setGallery(prev => prev.map((item, idx) => (idx === index ? { ...item, image: url } : item)));
      notify('Photo de galerie chargée ! Cliquez sur Enregistrer pour publier.');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUploadingTarget('');
    }
  };

  const handleAddGalleryItem = () => {
    setGallery(prev => [
      ...prev,
      { id: `gal_${Date.now()}`, image: '', title: 'Nouvelle photo', category: 'Ambiance' }
    ]);
  };

  const handleRemoveGalleryItem = (index) => {
    if (!confirm('Retirer cette photo de la galerie ?')) return;
    setGallery(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings({
        ...settings,
        hero,
        gallery: gallery.filter(g => g.image?.trim())
      });
      notify("Textes d'accueil et images enregistrés en direct !");
    } catch (err) {
      notify(err.message || 'Erreur lors de la sauvegarde.', 'error');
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

      {/* Textes & Photo Hero */}
      <div className="rounded-2xl border border-border bg-background/50 p-5 space-y-4">
        <h3 className="font-serif text-base font-bold text-foreground">Bannière & Textes d'accueil</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-muted-foreground mb-1">Titre ligne 1 (blanc)</label>
            <input
              type="text"
              value={hero.titlePart1}
              onChange={e => setHero({ ...hero, titlePart1: e.target.value })}
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-muted-foreground mb-1">Titre ligne 2 (orange)</label>
            <input
              type="text"
              value={hero.titlePart2}
              onChange={e => setHero({ ...hero, titlePart2: e.target.value })}
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold text-muted-foreground mb-1">Texte de présentation</label>
            <textarea
              rows={3}
              value={hero.subtitle}
              onChange={e => setHero({ ...hero, subtitle: e.target.value })}
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-muted-foreground mb-1">Note Google affichée</label>
            <input
              type="text"
              value={hero.googleScoreText}
              onChange={e => setHero({ ...hero, googleScoreText: e.target.value })}
              placeholder="4,1 sur Google"
              className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2 space-y-2">
            <label className="block font-semibold text-muted-foreground">Photo principale d'arrière-plan</label>
            <div className="flex flex-wrap items-center gap-3">
              {hero.image && (
                <img
                  src={hero.image}
                  alt="Hero"
                  className="h-16 w-28 rounded-xl object-cover border border-border"
                />
              )}
              <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-4 py-2.5 text-xs font-bold text-primary hover:bg-primary/20">
                <Upload className="size-4" />
                <span>{uploadingTarget === 'hero' ? 'Envoi...' : 'Changer la photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={Boolean(uploadingTarget)}
                  onChange={handleHeroImageUpload}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={hero.image}
                onChange={e => setHero({ ...hero, image: e.target.value })}
                className="flex-1 min-w-[200px] rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Galerie photos */}
      <div className="rounded-2xl border border-border bg-background/50 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-base font-bold text-foreground">Photos de la Galerie Ambiance</h3>
          <button
            type="button"
            onClick={handleAddGalleryItem}
            className="flex items-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 px-3.5 py-2 text-xs font-bold text-primary hover:bg-primary/20"
          >
            <Plus className="size-3.5" /> Ajouter une photo
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {gallery.map((item, idx) => (
            <div key={item.id || idx} className="rounded-2xl border border-border bg-card p-3 space-y-2.5">
              <div className="flex items-center gap-3">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="size-16 rounded-xl object-cover shrink-0 border border-border"
                  />
                ) : (
                  <div className="size-16 rounded-xl bg-secondary flex items-center justify-center shrink-0 text-muted-foreground">
                    <ImageIcon className="size-5" />
                  </div>
                )}
                <div className="flex-1 space-y-1.5 min-w-0">
                  <input
                    type="text"
                    value={item.title}
                    onChange={e =>
                      setGallery(prev =>
                        prev.map((g, i) => (i === idx ? { ...g, title: e.target.value } : g))
                      )
                    }
                    placeholder="Légende de la photo"
                    className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-[11px] font-semibold text-foreground hover:border-primary">
                      <Upload className="size-3" />
                      <span>{uploadingTarget === `gallery_${idx}` ? 'Envoi...' : 'Importer'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={Boolean(uploadingTarget)}
                        onChange={e => handleGalleryUpload(e, idx)}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => handleRemoveGalleryItem(idx)}
                      className="rounded-lg border border-border p-1.5 text-muted-foreground hover:text-red-400"
                      title="Supprimer"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving || Boolean(uploadingTarget)}
          className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-xs font-bold text-white shadow-lg hover:bg-primary-hover disabled:opacity-60"
        >
          <Check className="size-4" /> {saving ? 'Enregistrement...' : 'Enregistrer accueil & galerie'}
        </button>
      </div>
    </form>
  );
}
