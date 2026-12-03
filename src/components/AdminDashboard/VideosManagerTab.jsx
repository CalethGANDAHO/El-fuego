import React, { useState, useEffect } from 'react';
import { Check, Eye, EyeOff } from 'lucide-react';
import { useSiteContent } from '../../context/SiteContentContext';

/**
 * Onglet gérant « Vidéos » : affiche TOUT le catalogue de vidéos (y compris
 * celles qui ne sont pas visibles sur le site) et permet d'activer/désactiver
 * chacune d'elles avant d'enregistrer.
 */
export default function VideosManagerTab() {
  const { settings, updateSettings } = useSiteContent();
  const [videos, setVideos] = useState(settings.videos || []);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    setVideos(settings.videos || []);
  }, [settings]);

  const notify = (text, type = 'success') => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: '', text: '' }), 4000);
  };

  const toggleVideo = (id) => {
    setVideos((prev) => prev.map((v) => (v.id === id ? { ...v, visible: !v.visible } : v)));
  };

  const visibleCount = videos.filter((v) => v.visible).length;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings({ ...settings, videos });
      notify('Vidéos enregistrées ! Le site affiche désormais votre sélection.');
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

      <div className="rounded-2xl border border-border bg-background/50 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-base font-bold text-foreground">Vidéos du site</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Cochez les vidéos à afficher dans la section « Vidéos » du site.
            </p>
          </div>
          <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
            {visibleCount} / {videos.length} affichée{visibleCount > 1 ? 's' : ''}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {videos.map((video) => {
            const isVisible = Boolean(video.visible);
            return (
              <button
                key={video.id}
                type="button"
                onClick={() => toggleVideo(video.id)}
                title={isVisible ? 'Cliquer pour masquer' : 'Cliquer pour afficher'}
                className={`group relative overflow-hidden rounded-2xl border text-left transition ${
                  isVisible ? 'border-primary ring-2 ring-primary/40' : 'border-border opacity-70'
                }`}
              >
                <div className="relative aspect-[9/16] w-full bg-black">
                  <video
                    src={video.src}
                    muted
                    playsInline
                    preload="metadata"
                    tabIndex={-1}
                    className="pointer-events-none absolute inset-0 size-full object-cover"
                  />
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />

                  {/* Badge d'état (affichée / masquée) */}
                  <span
                    className={`absolute left-2 top-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${
                      isVisible ? 'bg-primary text-white' : 'bg-black/70 text-white/80'
                    }`}
                  >
                    {isVisible ? <Eye className="size-3" /> : <EyeOff className="size-3" />}
                    <span>{isVisible ? 'Affichée' : 'Masquée'}</span>
                  </span>

                  {/* Nombre d'ordre */}
                  <span className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-bold text-white/80">
                    {video.id.replace('video', '#')}
                  </span>

                  <span className="pointer-events-none absolute bottom-2 left-2 right-2 line-clamp-2 font-serif text-[11px] font-bold text-white drop-shadow">
                    {video.title}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-xs font-bold text-white shadow-lg hover:bg-primary-hover disabled:opacity-60"
        >
          <Check className="size-4" /> {saving ? 'Enregistrement...' : 'Enregistrer les vidéos'}
        </button>
      </div>
    </form>
  );
}
