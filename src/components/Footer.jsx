import React from 'react';
import { Mail } from 'lucide-react';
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
      </div>
    </footer>
  );
}
