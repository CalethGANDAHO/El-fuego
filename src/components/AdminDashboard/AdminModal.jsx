import React, { useState, useEffect } from 'react';
import { X, Lock, LogOut } from 'lucide-react';
import AdminDashboardView from './AdminDashboardView';
import { RESTAURANT_CONFIG } from '../../data/restaurant.config';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useSiteContent } from '../../context/SiteContentContext';

export default function AdminModal({ isOpen, onClose }) {
  const { settings } = useSiteContent();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen || !isSupabaseConfigured || !supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data?.session) {
        setIsAuthenticated(true);
      }
    });
  }, [isOpen]);

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (isSupabaseConfigured && supabase) {
      setSubmitting(true);
      try {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });
        if (error) {
          setErrorMsg('E-mail ou mot de passe administrateur incorrect.');
        } else {
          setIsAuthenticated(true);
          setPassword('');
        }
      } catch {
        setErrorMsg('Impossible de joindre Supabase Auth.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const correctPassword =
      import.meta.env.VITE_ADMIN_PASSWORD || RESTAURANT_CONFIG.admin.defaultPassword;
    if (password === correctPassword) {
      setIsAuthenticated(true);
      setErrorMsg('');
    } else {
      setErrorMsg('Mot de passe incorrect.');
    }
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setIsAuthenticated(false);
    setPassword('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-[2rem] border border-border bg-card p-5 sm:p-8 text-foreground shadow-2xl">
        <div className="absolute top-5 right-5 flex items-center gap-2">
          {isAuthenticated && (
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
              title="Se déconnecter"
            >
              <LogOut className="size-3.5" />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-full bg-secondary text-muted-foreground hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex items-center gap-3 mb-6 pr-24">
          <div className="size-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary shrink-0">
            <Lock className="size-5" />
          </div>
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold">Tableau de Bord Restaurateur</h2>
            <span className="text-xs text-muted-foreground">{settings.identity.name}</span>
          </div>
        </div>

        {!isAuthenticated ? (
          <form onSubmit={handleLogin} className="max-w-sm mx-auto py-10 text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              {isSupabaseConfigured
                ? 'Connectez-vous avec votre compte gérant pour modifier le menu, les images, les contacts et consulter les réservations.'
                : 'Veuillez saisir le mot de passe restaurateur pour accéder à la gestion du site et aux réservations.'}
            </p>

            {isSupabaseConfigured && (
              <input
                type="email"
                required
                placeholder="E-mail gérant..."
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-border bg-background px-5 py-3 text-center text-sm text-foreground focus:border-primary focus:outline-none"
              />
            )}

            <input
              type="password"
              required
              placeholder="Mot de passe..."
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full rounded-2xl border border-border bg-background px-5 py-3 text-center text-sm text-foreground focus:border-primary focus:outline-none"
            />

            {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-2xl bg-primary py-3.5 text-sm font-bold text-white shadow-lg hover:bg-primary-hover disabled:opacity-60"
            >
              {submitting ? 'Connexion...' : "Déverrouiller l'accès"}
            </button>
          </form>
        ) : (
          <AdminDashboardView />
        )}
      </div>
    </div>
  );
}
