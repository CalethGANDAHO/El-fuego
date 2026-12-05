import { supabase, isSupabaseConfigured } from './supabase';
import { RESTAURANT_CONFIG } from '../data/restaurant.config';
import { menuDishes } from '../data/menuData';
import { galleryImages } from '../data/galleryData';
import { videoCatalog } from '../data/videosData';

const SETTINGS_STORAGE_KEY = 'elfuego_site_settings_v1';
const MENU_STORAGE_KEY = 'elfuego_menu_items_v1';

export const MENU_CATEGORIES = [
  { id: 'all', label: 'Tout le menu' },
  { id: 'grill', label: '🔥 Grillades' },
  { id: 'pizza', label: '🍕 Pizzas Artisanales' },
  { id: 'salade', label: '🥗 Salades' },
  { id: 'fruits', label: '🍉 Fruits & Jus' },
  { id: 'bar', label: '🍹 Cocktails & Boissons' }
];

export const DEFAULT_SITE_SETTINGS = {
  identity: {
    name: RESTAURANT_CONFIG.identity.name,
    shortBrandLeft: 'El Fuego',
    shortBrandRight: '& Exoti’K',
    locationBadge: 'Cotonou · Akpakpa',
    type: RESTAURANT_CONFIG.identity.type,
    tagline: RESTAURANT_CONFIG.identity.tagline,
    address: RESTAURANT_CONFIG.identity.address,
    addressHint: 'Akpakpa, carrefour Le Bélier (direction plage).',
    city: RESTAURANT_CONFIG.identity.city,
    country: RESTAURANT_CONFIG.identity.country,
    currency: RESTAURANT_CONFIG.identity.currency
  },
  contact: {
    email: 'contact@elfuego-cotonou.com',
    phoneFormatted: RESTAURANT_CONFIG.contact.phoneFormatted,
    whatsappNumber: RESTAURANT_CONFIG.contact.whatsappNumber,
    instagram: RESTAURANT_CONFIG.contact.instagram,
    // Lien direct vers le profil Instagram réel (déduit du pseudo configuré)
    instagramUrl: `https://instagram.com/${RESTAURANT_CONFIG.contact.instagram.replace('@', '')}`,
    mapsUrl: RESTAURANT_CONFIG.contact.mapsUrl
  },
  hours: {
    weekdaysLabel: 'Lun – Ven : 9h00 – Minuit',
    weekendsLabel: 'Sam – Dim : 9h00 – 1h00 du matin',
    openHour: 9,
    weekdayCloseLabel: 'minuit',
    weekendCloseLabel: '1h00 du matin'
  },
  hero: {
    image: '/images/facade_jeep.jpg',
    googleScoreText: '',
    titlePart1: 'Le feu des grillades,',
    titlePart2: 'la fraîcheur des fruits.',
    subtitle:
      "Restaurant, pizzeria, bar à cocktails et comptoir de fruits frais d'exception à Akpakpa, Cotonou. Savourez nos créations sur place, à emporter ou en livraison rapide.",
    showPrices: true
  },
  gallery: galleryImages,
  // Catalogue complet des vidéos : le gérant choisit lesquelles afficher
  videos: videoCatalog
};

const EXTRA_ORDER_ITEMS = [
  { id: 'salad_cesar', category: 'salade', name: 'Salade César', description: 'Laitue romaine, poulet grillé, croûtons dorés et sauce César maison.', price: '', image: '', badge: '', show_in_menu: false, show_in_order: true },
  { id: 'salad_avocado_shrimp', category: 'salade', name: 'Salade avocat crevettes', description: 'Avocat frais du Bénin, crevettes sautées et vinaigrette citronnée.', price: '', image: '', badge: '', show_in_menu: false, show_in_order: true },
  { id: 'pizza_elfuego', category: 'pizza', name: 'Pizza El Fuego', description: 'Création signature du chef, pâte fine artisanale et garniture généreuse.', price: '', image: '', badge: 'Signature', show_in_menu: false, show_in_order: true },
  { id: 'pizza_margherita', category: 'pizza', name: 'Margherita classique', description: 'Sauce tomate maison, mozzarella fondante et basilic frais.', price: '', image: '', badge: '', show_in_menu: false, show_in_order: true },
  { id: 'pizza_4fromages', category: 'pizza', name: 'Quatre fromages', description: 'Mélange fondant de quatre fromages sélectionnés sur pâte croustillante.', price: '', image: '', badge: '', show_in_menu: false, show_in_order: true },
  { id: 'pizza_4saisons', category: 'pizza', name: 'Quatre saisons', description: 'Légumes grillés, jambon, champignons et olives noires.', price: '', image: '', badge: '', show_in_menu: false, show_in_order: true },
  { id: 'pizza_reine', category: 'pizza', name: 'Reine', description: 'Sauce tomate, mozzarella, jambon et champignons frais.', price: '', image: '', badge: '', show_in_menu: false, show_in_order: true },
  { id: 'pizza_seafood', category: 'pizza', name: 'Fruits de mer', description: 'Crevettes, calamars marinés à l’ail et persil sur pâte fine.', price: '', image: '', badge: '', show_in_menu: false, show_in_order: true },
  { id: 'fruit_tasting', category: 'fruits', name: 'Assiette dégustation', description: 'Assortiment de fruits frais de saison préparés à la minute.', price: '', image: '', badge: '', show_in_menu: false, show_in_order: true },
  { id: 'drink_beer', category: 'bar', name: 'Bière fraîche', description: 'Sélection de bières locales et internationales servies glacées.', price: '', image: '', badge: '', show_in_menu: false, show_in_order: true },
  { id: 'drink_juice', category: 'bar', name: 'Jus naturel pressé', description: 'Ananas, mangue, bissap ou gingembre pressés du jour.', price: '', image: '', badge: '', show_in_menu: false, show_in_order: true }
];

export const DEFAULT_MENU_ITEMS = [
  ...menuDishes.map((d, idx) => ({
    id: d.id,
    category: d.category,
    name: d.name,
    description: d.description || '',
    price: d.price || '',
    badge: d.badge || '',
    image: d.image || '',
    available: true,
    show_in_menu: true,
    show_in_order: true,
    sort_order: idx + 1
  })),
  ...EXTRA_ORDER_ITEMS.map((d, idx) => ({
    ...d,
    available: true,
    sort_order: menuDishes.length + idx + 1
  }))
];

function mergeSettings(base, override) {
  if (!override || typeof override !== 'object') return base;
  return {
    identity: { ...base.identity, ...(override.identity || {}) },
    contact: { ...base.contact, ...(override.contact || {}) },
    hours: { ...base.hours, ...(override.hours || {}) },
    hero: { ...base.hero, ...(override.hero || {}) },
    gallery: Array.isArray(override.gallery) ? override.gallery : base.gallery,
    // Le gérant peut activer/désactiver chaque vidéo : on conserve le catalogue complet
    videos: Array.isArray(override.videos) ? override.videos : base.videos
  };
}

export function getLocalSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    return raw ? mergeSettings(DEFAULT_SITE_SETTINGS, JSON.parse(raw)) : DEFAULT_SITE_SETTINGS;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

function saveLocalSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('Impossible de sauvegarder les réglages en local:', e);
  }
}

export function getLocalMenuItems() {
  try {
    const raw = localStorage.getItem(MENU_STORAGE_KEY);
    if (!raw) return DEFAULT_MENU_ITEMS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_MENU_ITEMS;
  } catch {
    return DEFAULT_MENU_ITEMS;
  }
}

function saveLocalMenuItems(items) {
  try {
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.warn('Impossible de sauvegarder le menu en local:', e);
  }
}

export async function fetchSiteContent() {
  let settings = getLocalSettings();
  let menuItems = getLocalMenuItems();

  if (isSupabaseConfigured && supabase) {
    try {
      const [settingsRes, menuRes] = await Promise.all([
        supabase.from('site_settings').select('data').eq('id', 'main').maybeSingle(),
        supabase.from('menu_items').select('*').order('sort_order', { ascending: true })
      ]);

      if (!settingsRes.error && settingsRes.data?.data) {
        settings = mergeSettings(DEFAULT_SITE_SETTINGS, settingsRes.data.data);
        saveLocalSettings(settings);
      }

      if (!menuRes.error && Array.isArray(menuRes.data) && menuRes.data.length > 0) {
        menuItems = menuRes.data;
        saveLocalMenuItems(menuItems);
      }
    } catch (e) {
      console.warn('Chargement Supabase impossible, utilisation du cache local:', e);
    }
  }

  return { settings, menuItems };
}

export async function persistSiteSettings(nextSettings) {
  const merged = mergeSettings(DEFAULT_SITE_SETTINGS, nextSettings);

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('site_settings')
      .upsert(
        {
          id: 'main',
          data: merged,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'id' }
      );
    if (error) throw new Error(error.message || 'Erreur lors de la sauvegarde Supabase.');
    saveLocalSettings(merged);
    return merged;
  }

  if (import.meta.env.PROD) {
    throw new Error('Supabase n’est pas configuré. Les modifications ne peuvent pas être partagées en production.');
  }

  saveLocalSettings(merged);
  return merged;
}

export async function upsertMenuItem(item) {
  const payload = {
    id: item.id || `dish_${Date.now()}`,
    category: item.category || 'grill',
    name: (item.name || '').trim(),
    description: (item.description || '').trim(),
    price: (item.price || '').trim(),
    badge: (item.badge || '').trim(),
    image: (item.image || '').trim(),
    available: item.available !== false,
    show_in_menu: item.show_in_menu !== false,
    show_in_order: item.show_in_order !== false,
    sort_order: Number.isFinite(Number(item.sort_order)) ? Number(item.sort_order) : 99,
    updated_at: new Date().toISOString()
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('menu_items')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();
    if (error) throw new Error(error.message || 'Erreur lors de la sauvegarde du plat.');
    return data || payload;
  }

  if (import.meta.env.PROD) {
    throw new Error('Supabase n’est pas configuré. Le menu ne peut pas être modifié en production.');
  }

  const current = getLocalMenuItems();
  const exists = current.some(m => m.id === payload.id);
  const updated = exists
    ? current.map(m => (m.id === payload.id ? payload : m))
    : [...current, payload];
  saveLocalMenuItems(updated);
  return payload;
}

export async function removeMenuItem(id) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('menu_items').delete().eq('id', id);
    if (error) throw new Error(error.message || 'Erreur lors de la suppression du plat.');
  } else if (import.meta.env.PROD) {
    throw new Error('Supabase n’est pas configuré. Le menu ne peut pas être modifié en production.');
  }

  const current = getLocalMenuItems();
  const updated = current.filter(m => m.id !== id);
  saveLocalMenuItems(updated);
}

export async function seedDefaultMenuToSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    if (import.meta.env.PROD) {
      throw new Error('Supabase n’est pas configuré. Le menu par défaut ne peut pas être synchronisé en production.');
    }
    saveLocalMenuItems(DEFAULT_MENU_ITEMS);
    return DEFAULT_MENU_ITEMS;
  }

  const rows = DEFAULT_MENU_ITEMS.map(item => ({
    ...item,
    updated_at: new Date().toISOString()
  }));

  const { data, error } = await supabase
    .from('menu_items')
    .upsert(rows, { onConflict: 'id' })
    .select();

  if (error) throw new Error(error.message || "Erreur lors de l'initialisation du menu.");
  const result = Array.isArray(data) && data.length > 0 ? data : rows;
  saveLocalMenuItems(result);
  return result;
}

/**
 * Compresse une image côté client (max 1400px, JPEG 82%) pour un chargement rapide sur mobile.
 */
async function compressImage(file, maxWidth = 1400, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Impossible de lire le fichier image."));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Format d'image invalide."));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error("Erreur lors de la compression de l'image."));
            resolve({ blob, dataUrl: canvas.toDataURL('image/jpeg', quality) });
          },
          'image/jpeg',
          quality
        );
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadRestaurantImage(file, folder = 'uploads') {
  if (!file) throw new Error('Aucun fichier sélectionné.');
  const { blob, dataUrl } = await compressImage(file);

  if (isSupabaseConfigured && supabase) {
    const safeName = (file.name || 'image')
      .toLowerCase()
      .replace(/[^a-z0-9.]+/g, '-')
      .replace(/\.[^.]+$/, '');
    const path = `${folder}/${Date.now()}-${safeName}.jpg`;

    const { error: uploadError } = await supabase.storage
      .from('restaurant-media')
      .upload(path, blob, {
        contentType: 'image/jpeg',
        cacheControl: '31536000',
        upsert: true
      });

    if (uploadError) {
      throw new Error(uploadError.message || "Erreur lors de l'envoi de l'image vers Supabase Storage.");
    }

    const { data } = supabase.storage.from('restaurant-media').getPublicUrl(path);
    if (!data?.publicUrl) throw new Error("Impossible de récupérer l'URL publique de l'image.");
    return data.publicUrl;
  }

  // Fallback local (Mode Démo sans Supabase)
  return dataUrl;
}
