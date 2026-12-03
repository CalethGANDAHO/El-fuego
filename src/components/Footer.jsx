import React from 'react';
import { Mail, Sparkles } from 'lucide-react';
import InstagramIcon from './icons/InstagramIcon';
import { useLanguage } from '../context/LanguageContext';
import { useSiteContent } from '../context/SiteContentContext';

export default function Footer() {
  const { t } = useLanguage();
  const { settings } = useSiteContent();
  const { identity, contact } = settings;

  return (
    <footer className="border-t border-border bg-card/60 py-12 text-center text-xs text-muted-foreground transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex justify-center mb-6">
          <div className="bg-white rounded-2xl p-3 shadow-md max-w-[220px]">
            <img src="/images/logos.png" alt="Logos El Fuego et Exoti'K" className="h-10 w-auto object-contain mx-auto" />
          </div>
        </div>

        <p className="font-semibold text-foreground text-sm mb-2">
          {identity.name} — {identity.city}, {identity.country}
        </p>
        <p className="mb-4">
          {identity.type} · {identity.tagline}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 my-4">
          <a
            href={contact.instagramUrl || 'https://instagram.com'}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-full bg-secondary text-foreground hover:text-primary transition-colors"
            title={contact.instagram || 'Instagram'}
          >
            <InstagramIcon className="size-4" />
          </a>
          {contact.email && (
            <a
              href={`mailto:${contact.email}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-foreground hover:text-primary transition-colors"
            >
              <Mail className="size-3.5" />
              <span>{contact.email}</span>
            </a>
          )}
        </div>

        <p className="text-[11px] text-muted-foreground/80">
          &copy; {new Date().getFullYear()} {identity.name}. {t('footerRights')}
        </p>

        {/* Signature de l'agence ayant réalisé le site */}
        <div className="mt-5 pt-4 border-t border-border/60 flex flex-col items-center gap-1">
          <a
            href="https://famous-cascaron-9a1fc6.netlify.app/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Découvrir le prospectus d'El-Sabaoth Digital Solutions, réalisé par Caleth et El-Schamma"
            className="inline-flex flex-col items-center gap-1 text-[11px] text-muted-foreground hover:text-primary transition-colors"
            title="Découvrir le prospectus El-Sabaoth Digital Solutions"
          >
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="size-3" />
              <span>{t('footerCredit')}</span>
              <span className="font-semibold text-foreground">El-Sabaoth Digital Solutions</span>
            </span>
            <span className="text-[10px] text-muted-foreground/70">
              C. &amp; E.-S. · Cotonou, Bénin
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
