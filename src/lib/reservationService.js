import { supabase, isSupabaseConfigured } from './supabase';
import { RESTAURANT_CONFIG } from '../data/restaurant.config';
import { getLocalSettings } from './siteContentService';

export const SLOTS = RESTAURANT_CONFIG.slots;
export const OCCASIONS = RESTAURANT_CONFIG.occasions;

const LOCAL_STORAGE_KEY = 'elfuego_reservations_data';

function getLocalReservations() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalReservations(data) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Erreur sauvegarde locale:", e);
  }
}

export function generateReference() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const year = new Date().getFullYear();
  return `FUEGO-${year}-${rand}`;
}

export function validateBeninPhone(phone) {
  if (!phone) return { valid: false, error: "Le numéro de téléphone est requis." };
  const cleaned = phone.replace(/[\s\-\(\)\.]/g, '');
  const regex = /^(?:\+229|00229)?(01|4[0-9]|5[0-9]|6[0-9]|9[0-9])\d{6}$/;
  if (!regex.test(cleaned)) {
    return {
      valid: false,
      error: "Veuillez entrer un numéro béninois valide (ex: +229 01 59 29 02 29 ou 59290229)."
    };
  }
  let normalized = cleaned;
  if (normalized.startsWith('+229')) {
    normalized = normalized.substring(4);
  } else if (normalized.startsWith('00229')) {
    normalized = normalized.substring(5);
  }
  return {
    valid: true,
    formatted: `+229 ${normalized.substring(0, 2)} ${normalized.substring(2, 4)} ${normalized.substring(4, 6)} ${normalized.substring(6)}`
  };
}

export async function createReservation(bookingData) {
  if (bookingData.website_honeypot) {
    throw new Error("Erreur de validation.");
  }

  const phoneValidation = validateBeninPhone(bookingData.telephone);
  if (!phoneValidation.valid) {
    throw new Error(phoneValidation.error);
  }

  const reference = generateReference();
  const newReservation = {
    ...bookingData,
    telephone: phoneValidation.formatted,
    reference,
    statut: 'EN_ATTENTE',
    created_at: new Date().toISOString()
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from('reservations')
        .insert([newReservation]);
      if (error) {
        if (import.meta.env.PROD) {
          throw new Error("La demande n’a pas été enregistrée. Réessayez ou contactez le restaurant sur WhatsApp.");
        }
        console.warn("Supabase indisponible, sauvegarde locale de développement.");
      } else {
        return newReservation;
      }
    } catch (e) {
      if (import.meta.env.PROD) {
        throw e instanceof Error
          ? e
          : new Error("La demande n’a pas été enregistrée. Réessayez ou contactez le restaurant sur WhatsApp.");
      }
      console.warn("Supabase indisponible, sauvegarde locale de développement.");
    }
  }

  if (import.meta.env.PROD) {
    throw new Error("La réservation en ligne n’est pas disponible. Votre demande n’a pas été enregistrée; contactez le restaurant sur WhatsApp.");
  }

  const list = getLocalReservations();
  list.unshift(newReservation);
  saveLocalReservations(list);
  return newReservation;
}

export async function getReservationByReference(reference) {
  if (!reference) return null;
  const cleanRef = reference.trim().toUpperCase();

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .rpc('get_reservation_by_reference', { p_reference: cleanRef });
      if (error) throw error;
      if (!error && Array.isArray(data) && data.length > 0) {
        return data[0];
      }
      return null;
    } catch (e) {
      if (import.meta.env.PROD) {
        throw new Error('Impossible de vérifier cette référence auprès du restaurant. Réessayez plus tard.');
      }
    }
  } else if (import.meta.env.PROD) {
    throw new Error('La consultation des demandes est indisponible sans Supabase.');
  }

  const list = getLocalReservations();
  return list.find(r => r.reference.toUpperCase() === cleanRef) || null;
}

export async function cancelReservation(reference) {
  if (!reference) return false;
  const cleanRef = reference.trim().toUpperCase();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .rpc('cancel_reservation_by_reference', { p_reference: cleanRef });
    if (error) throw new Error('Impossible d’annuler la demande auprès du restaurant.');
    if (!data) throw new Error('Cette demande ne peut pas être annulée.');
    return true;
  } else if (import.meta.env.PROD) {
    throw new Error('L’annulation des demandes est indisponible sans Supabase.');
  }

  const list = getLocalReservations();
  const updated = list.map(r => r.reference.toUpperCase() === cleanRef ? { ...r, statut: 'ANNULE' } : r);
  saveLocalReservations(updated);
  return true;
}

export async function updateReservationStatus(reference, statut) {
  if (!reference) return false;
  const cleanRef = reference.trim().toUpperCase();

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('reservations')
      .update({ statut })
      .eq('reference', cleanRef);
    if (error) throw new Error(error.message || 'Erreur lors de la mise à jour.');
  }

  const list = getLocalReservations();
  const updated = list.map(r => (r.reference.toUpperCase() === cleanRef ? { ...r, statut } : r));
  saveLocalReservations(updated);
  return true;
}

export async function getAllReservations() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('reservations')
        .select('*')
        .order('date', { ascending: false });
      if (error) throw error;
      return data || [];
    } catch (e) {
      if (import.meta.env.PROD) {
        throw new Error("Impossible de charger les réservations depuis Supabase. Vérifiez la connexion et les droits du compte gérant.");
      }
    }
  } else if (import.meta.env.PROD) {
    throw new Error("Supabase n’est pas configuré. Les réservations partagées ne sont pas disponibles.");
  }
  return getLocalReservations();
}

export function generateWhatsAppConfirmationLink(reservation) {
  const settings = getLocalSettings();
  const phone = settings.contact?.whatsappNumber || RESTAURANT_CONFIG.contact.whatsappNumber;
  const address = settings.identity?.address || RESTAURANT_CONFIG.identity.address;

  const msg = `🔥 *EL FUEGO & EXOTI’K — DEMANDE DE RÉSERVATION*\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `📋 *RÉFÉRENCE :* \`${reservation.reference}\`\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
    `📅 *Date :* ${reservation.date}\n` +
    `🕐 *Heure d'arrivée :* ${reservation.heure}\n` +
    `👥 *Nombre de personnes :* ${reservation.personnes} couvert(s)\n` +
    `🎉 *Occasion :* ${reservation.occasion}\n\n` +
    `👤 *Nom complet :* ${reservation.nom}\n` +
    `📞 *Téléphone :* ${reservation.telephone}\n` +
    (reservation.demandes_speciales ? `📝 *Précisions :* ${reservation.demandes_speciales}\n` : '') +
    `\n━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `⏳ *Cette demande reste en attente de confirmation du restaurant.*\n` +
    `📍 ${address}\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `Merci de vérifier la disponibilité et de me confirmer cette demande.`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

export function generateWhatsAppFallbackLink() {
  const settings = getLocalSettings();
  const phone = settings.contact?.whatsappNumber || RESTAURANT_CONFIG.contact.whatsappNumber;
  const msg = `Bonjour ${settings.identity?.name || "El Fuego & Exoti'K"}, j'aimerais réserver une table.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}
