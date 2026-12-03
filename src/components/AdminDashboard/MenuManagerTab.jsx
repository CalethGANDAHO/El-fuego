import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Upload, Eye, EyeOff, Check, X, RotateCcw, Image as ImageIcon } from 'lucide-react';
import { useSiteContent } from '../../context/SiteContentContext';
import { uploadRestaurantImage } from '../../lib/siteContentService';

const EMPTY_DISH = {
  id: '',
  category: 'grill',
  name: '',
  description: '',
  price: '',
  badge: '',
  image: '',
  available: true,
  show_in_menu: true,
  show_in_order: true,
  sort_order: 50
};

export default function MenuManagerTab() {
  const {
    settings,
    menuItems,
    menuCategories,
    updateSettings,
    saveMenuItem,
    deleteMenuItem,
    resetDefaultMenu
  } = useSiteContent();

  const [filterCat, setFilterCat] = useState('all');
  const [editingDish, setEditingDish] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const showPrices = settings.hero?.showPrices !== false;

  const notify = (text, type = 'success') => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: '', text: '' }), 4000);
  };

  const handleToggleGlobalPrices = async () => {
    try {
      await updateSettings({
        ...settings,
        hero: { ...settings.hero, showPrices: !showPrices }
      });
      notify(
        !showPrices
          ? 'Les prix sont maintenant visibles sur le site.'
          : 'Les prix sont maintenant masqués sur le site.'
      );
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !editingDish) return;
    setUploading(true);
    try {
      const url = await uploadRestaurantImage(file, 'menu');
      setEditingDish(prev => ({ ...prev, image: url }));
      notify('Photo chargée avec succès ! Cliquez sur Enregistrer le plat pour valider.');
    } catch (err) {
      notify(err.message || "Erreur lors de l'envoi de l'image.", 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveDish = async (e) => {
    e.preventDefault();
    if (!editingDish?.name?.trim()) return;
    setSaving(true);
    try {
      await saveMenuItem(editingDish);
      setEditingDish(null);
      notify('Plat enregistré et mis à jour en direct !');
    } catch (err) {
      notify(err.message || 'Erreur lors de la sauvegarde.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailability = async (dish) => {
    try {
      await saveMenuItem({ ...dish, available: dish.available === false });
      notify(dish.available === false ? `"${dish.name}" réactivé.` : `"${dish.name}" masqué (rupture).`);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (dish) => {
    if (!confirm(`Supprimer définitivement "${dish.name}" ?`)) return;
    try {
      await deleteMenuItem(dish.id);
      notify(`"${dish.name}" supprimé.`);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleSeedDefault = async () => {
    if (!confirm('Synchroniser / restaurer les plats par défaut dans la base de données ?')) return;
    setSaving(true);
    try {
      await resetDefaultMenu();
      notify('Menu initial synchronisé avec succès !');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const filtered = menuItems.filter(d => filterCat === 'all' || d.category === filterCat);

  return (
    <div className="space-y-6">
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

      {/* Barre d'actions globales */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background/50 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleToggleGlobalPrices}
            className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors ${
              showPrices
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                : 'border-border bg-secondary text-muted-foreground'
            }`}
          >
            {showPrices ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
            <span>{showPrices ? 'Prix affichés sur le site' : 'Prix masqués sur le site'}</span>
          </button>

          <button
            type="button"
            onClick={handleSeedDefault}
            disabled={saving}
            className="flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground hover:border-primary"
            title="Envoyer la carte par défaut vers Supabase"
          >
            <RotateCcw className="size-3.5" /> Synchroniser menu par défaut
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditingDish({
              ...EMPTY_DISH,
              sort_order: menuItems.length + 1
            })
          }
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white shadow-lg hover:bg-primary-hover"
        >
          <Plus className="size-4" /> Ajouter un plat / boisson
        </button>
      </div>

      {/* Formulaire Ajout / Edition */}
      {editingDish && (
        <form
          onSubmit={handleSaveDish}
          className="rounded-3xl border border-primary/40 bg-background/80 p-5 sm:p-6 space-y-4 animate-fade-in"
        >
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h3 className="font-serif text-lg font-bold text-foreground">
              {editingDish.id ? `Modifier : ${editingDish.name}` : 'Nouveau plat ou cocktail'}
            </h3>
            <button
              type="button"
              onClick={() => setEditingDish(null)}
              className="rounded-full p-1.5 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-muted-foreground mb-1">Nom du plat *</label>
              <input
                type="text"
                required
                value={editingDish.name}
                onChange={e => setEditingDish({ ...editingDish, name: e.target.value })}
                placeholder="Ex : Poisson braisé royal"
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-muted-foreground mb-1">Catégorie</label>
              <select
                value={editingDish.category}
                onChange={e => setEditingDish({ ...editingDish, category: e.target.value })}
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                {menuCategories
                  .filter(c => c.id !== 'all')
                  .map(c => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-muted-foreground mb-1">
                Prix (ex : 4 500 FCFA — laisser vide si aucun)
              </label>
              <input
                type="text"
                value={editingDish.price}
                onChange={e => setEditingDish({ ...editingDish, price: e.target.value })}
                placeholder="Ex : 4 500 FCFA"
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-muted-foreground mb-1">Badge (facultatif)</label>
              <input
                type="text"
                value={editingDish.badge}
                onChange={e => setEditingDish({ ...editingDish, badge: e.target.value })}
                placeholder="Ex : Spécialité, Populaire, Nouveau"
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-muted-foreground mb-1">Description</label>
              <textarea
                rows={2}
                value={editingDish.description}
                onChange={e => setEditingDish({ ...editingDish, description: e.target.value })}
                placeholder="Ingrédients, accompagnement..."
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            {/* Image Upload */}
            <div className="sm:col-span-2 space-y-2">
              <label className="block font-semibold text-muted-foreground">Photo du plat</label>
              <div className="flex flex-wrap items-center gap-3">
                {editingDish.image ? (
                  <img
                    src={editingDish.image}
                    alt="Aperçu"
                    className="size-16 rounded-xl object-cover border border-border"
                  />
                ) : (
                  <div className="size-16 rounded-xl border border-dashed border-border flex items-center justify-center text-muted-foreground">
                    <ImageIcon className="size-5" />
                  </div>
                )}

                <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-4 py-2.5 text-xs font-bold text-primary hover:bg-primary/20">
                  <Upload className="size-4" />
                  <span>{uploading ? 'Envoi en cours...' : 'Choisir une photo (Téléphone / PC)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploading}
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>

                <input
                  type="text"
                  value={editingDish.image}
                  onChange={e => setEditingDish({ ...editingDish, image: e.target.value })}
                  placeholder="Ou coller un lien d'image (/images/...)"
                  className="flex-1 min-w-[200px] rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            {/* Options d'affichage */}
            <div className="sm:col-span-2 flex flex-wrap gap-4 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingDish.available !== false}
                  onChange={e => setEditingDish({ ...editingDish, available: e.target.checked })}
                  className="rounded accent-primary"
                />
                <span className="text-foreground font-medium">Disponible (en stock)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingDish.show_in_menu !== false}
                  onChange={e => setEditingDish({ ...editingDish, show_in_menu: e.target.checked })}
                  className="rounded accent-primary"
                />
                <span className="text-foreground font-medium">Afficher dans le Menu en images</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingDish.show_in_order !== false}
                  onChange={e => setEditingDish({ ...editingDish, show_in_order: e.target.checked })}
                  className="rounded accent-primary"
                />
                <span className="text-foreground font-medium">Afficher dans Commander en direct</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingDish(null)}
              className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white hover:bg-primary-hover disabled:opacity-60"
            >
              <Check className="size-4" /> {saving ? 'Enregistrement...' : 'Enregistrer le plat'}
            </button>
          </div>
        </form>
      )}

      {/* Filtres catégories */}
      <div className="flex flex-wrap gap-2">
        {menuCategories.map(cat => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setFilterCat(cat.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              filterCat === cat.id
                ? 'bg-primary text-white'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Liste des plats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map(dish => (
          <div
            key={dish.id}
            className={`flex items-center justify-between gap-3 rounded-2xl border p-3 transition-colors ${
              dish.available === false
                ? 'border-border/50 bg-background/30 opacity-60'
                : 'border-border bg-background/60'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              {dish.image ? (
                <img
                  src={dish.image}
                  alt={dish.name}
                  className="size-14 rounded-xl object-cover shrink-0 border border-border"
                />
              ) : (
                <div className="size-14 rounded-xl bg-secondary flex items-center justify-center shrink-0 text-muted-foreground">
                  <ImageIcon className="size-5" />
                </div>
              )}
              <div className="min-w-0">
                <h4 className="font-semibold text-sm text-foreground truncate">{dish.name}</h4>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="text-primary font-bold">{dish.price || 'Sans prix'}</span>
                  {dish.badge && (
                    <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[10px] text-primary font-bold">
                      {dish.badge}
                    </span>
                  )}
                  {dish.show_in_menu === false && (
                    <span className="text-[10px] text-amber-400">Commande uniquement</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleToggleAvailability(dish)}
                title={dish.available === false ? 'Rendre disponible' : 'Masquer (Rupture)'}
                className="rounded-lg border border-border p-2 text-muted-foreground hover:text-foreground hover:border-primary"
              >
                {dish.available === false ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setEditingDish(dish)}
                title="Modifier"
                className="rounded-lg border border-border p-2 text-muted-foreground hover:text-primary hover:border-primary"
              >
                <Pencil className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(dish)}
                title="Supprimer"
                className="rounded-lg border border-border p-2 text-muted-foreground hover:text-red-400 hover:border-red-400/50"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
