import React, { useState, useMemo } from 'react';
import { ShoppingBag, Plus, Minus, Send, PhoneCall } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteContent } from '../context/SiteContentContext';
import { AccordionGroup } from './Collapsible/AccordionGroup';
import AccordionItem from './Collapsible/AccordionItem';

export default function OrderSection() {
  const [quantities, setQuantities] = useState({});
  const [mode, setMode] = useState("Livraison");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [adresse, setAdresse] = useState("");
  const [notes, setNotes] = useState("");
  const { t } = useLanguage();
  const { menuItems, menuCategories, settings } = useSiteContent();

  const showPrices = settings.hero?.showPrices !== false;

  const orderGroups = useMemo(() => {
    const orderable = menuItems.filter(
      item => item.available !== false && item.show_in_order !== false
    );
    return menuCategories
      .filter(cat => cat.id !== 'all')
      .map(cat => ({
        category: cat.label,
        items: orderable.filter(item => item.category === cat.id)
      }))
      .filter(grp => grp.items.length > 0);
  }, [menuItems, menuCategories]);

  const updateQuantity = (item, delta) => {
    setQuantities(prev => {
      const cur = prev[item] || 0;
      const next = Math.max(0, cur + delta);
      return { ...prev, [item]: next };
    });
  };

  const selectedItems = Object.keys(quantities).filter(k => quantities[k] > 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      alert("Veuillez sélectionner au moins un article.");
      return;
    }
    if (!nom || !telephone) {
      alert("Veuillez renseigner votre nom et numéro WhatsApp.");
      return;
    }

    let message = `🛒 *COMMANDE EN LIGNE — EL FUEGO & EXOTI’K*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `🛵 *Mode :* ${mode}\n\n` +
      `📋 *Articles choisis :*\n` +
      selectedItems.map(k => `• ${quantities[k]}x ${k}`).join('\n') +
      `\n\n👤 *Nom :* ${nom}\n` +
      `📞 *Contact :* +229 ${telephone}\n` +
      (mode === "Livraison" && adresse ? `📍 *Adresse de livraison :* ${adresse}\n` : '') +
      (notes ? `📝 *Précisions :* ${notes}\n` : '') +
      `━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `Merci de me confirmer le montant et le délai estimé !`;

    const url = `https://wa.me/${settings.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <section id="commander" className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8">
      {/* PHASE 7 : la section devient un panneau dépliable. Le sur-titre, le
          titre et la description sont repris tels quels (clés de traduction
          existantes). Le contenu reste monté en permanence : le panier en
          cours est donc conservé quand on referme puis rouvre le panneau. */}
      <AccordionGroup>
        <AccordionItem
          id="commander"
          eyebrow={t('orderEyebrow')}
          title={t('orderTitle')}
          description={t('orderDesc')}
          icon={ShoppingBag}
          niveauTitre={2}
        >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Liste des Articles */}
        <div className="lg:col-span-7 glass rounded-3xl p-6 sm:p-8 border border-border">
          <h3 className="font-serif text-xl font-bold text-foreground mb-6 flex items-center gap-2">
            <ShoppingBag className="size-5 text-primary" /> {t('orderSelectDishes')}
          </h3>

          <div data-lenis-prevent className="space-y-6 max-h-[500px] overflow-y-auto pr-2 no-scrollbar">
            {orderGroups.map((grp, idx) => (
              <div key={idx}>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gold mb-3">{grp.category}</h4>
                <div className="space-y-2">
                  {grp.items.map(item => (
                    <div key={item.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-background/50 border border-border/60">
                      <div className="min-w-0">
                        <span className="text-sm text-foreground font-medium block truncate">{item.name}</span>
                        {showPrices && item.price && (
                          <span className="text-[11px] font-semibold text-primary">{item.price}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.name, -1)}
                          className="size-7 rounded-full bg-secondary border border-border flex items-center justify-center text-foreground hover:border-primary"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-5 text-center text-sm font-bold text-primary">
                          {quantities[item.name] || 0}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.name, 1)}
                          className="size-7 rounded-full bg-secondary border border-border flex items-center justify-center text-foreground hover:border-primary"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Formulaire Coordonnées */}
        <div className="lg:col-span-5 glass rounded-3xl p-6 sm:p-8 border border-border flex flex-col justify-between">
          <div>
            <h3 className="font-serif text-xl font-bold text-foreground mb-6">{t('orderYourInfo')}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  {t('orderServiceMode')}
                </label>
                <select
                  value={mode}
                  onChange={e => setMode(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="Livraison">{t('orderDelivery')}</option>
                  <option value="À emporter">{t('orderTakeaway')}</option>
                  <option value="Sur place">{t('orderDineIn')}</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  {t('orderFullName')}
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex : Boris KOUADIO"
                  value={nom}
                  onChange={e => setNom(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  {t('orderWhatsApp')}
                </label>
                <div className="flex gap-2">
                  <span className="flex items-center rounded-xl border border-border bg-secondary px-3 text-sm font-bold text-foreground">
                    +229
                  </span>
                  <input
                    type="tel"
                    required
                    placeholder="Ex : 59 29 02 29"
                    value={telephone}
                    onChange={e => setTelephone(e.target.value)}
                    className="flex-1 rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {mode === "Livraison" && (
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                    {t('orderAddress')}
                  </label>
                  <input
                    type="text"
                    placeholder="Quartier, point de repère..."
                    value={adresse}
                    onChange={e => setAdresse(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-1">
                  {t('orderNotes')}
                </label>
                <input
                  type="text"
                  placeholder="Ex : Piment séparé, sans oignon..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              {/* Résumé Panier */}
              <div className="rounded-xl border border-dashed border-border bg-background/40 p-4 text-xs text-muted-foreground">
                {selectedItems.length === 0 ? (
                  <span>Aucun article sélectionné pour l'instant.</span>
                ) : (
                  <div>
                    <strong className="text-primary block mb-1">Votre sélection ({selectedItems.length}) :</strong>
                    <span>{selectedItems.map(k => `${quantities[k]}x ${k}`).join(', ')}</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold text-white shadow-xl shadow-primary/30 hover:bg-primary-hover transition-all"
              >
                <Send className="size-4" /> {t('orderSubmit')}
              </button>
            </form>
          </div>

          <div className="mt-4 pt-4 border-t border-border text-center">
            <a
              href={`tel:${settings.contact.phoneFormatted}`}
              className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
            >
              <PhoneCall className="size-3.5 text-primary" /> {t('orderCallAlt')}
            </a>
          </div>
        </div>
      </div>
        </AccordionItem>
      </AccordionGroup>
    </section>
  );
}
