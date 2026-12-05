import React from 'react';
import { useSiteContent } from '../context/SiteContentContext';

export default function FloatingWhatsApp() {
  const { settings } = useSiteContent();
  const defaultMsg = encodeURIComponent(`Bonjour ${settings.identity.name}, j'aimerais avoir des informations.`);
  const url = `https://wa.me/${settings.contact.whatsappNumber}?text=${defaultMsg}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-20 lg:bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-[#25d366] px-4 py-3 text-sm font-bold text-white shadow-2xl hover:scale-105 transition-transform"
      title="Discuter sur WhatsApp"
    >
      <svg
        className="size-5"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          fill="white"
          d="M12 2a10 10 0 0 0-8.67 14.98L2 22l5.2-1.36A10 10 0 1 0 12 2Z"
        />
        <path
          fill="#25d366"
          d="M16.64 14.03c-.25-.13-1.48-.73-1.71-.82-.23-.08-.4-.12-.56.13-.17.25-.65.82-.8.99-.15.17-.29.19-.54.06-.25-.13-1.06-.39-2.02-1.24-.75-.67-1.25-1.5-1.4-1.75-.15-.25-.02-.39.11-.52.11-.11.25-.29.38-.43.12-.15.16-.25.25-.42.08-.17.04-.31-.02-.43-.07-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.09s.9 2.43 1.03 2.6c.12.17 1.77 2.7 4.28 3.79.6.26 1.07.41 1.44.52.61.19 1.16.16 1.6.1.49-.07 1.48-.61 1.69-1.2.21-.59.21-1.09.15-1.2-.06-.1-.23-.16-.48-.29Z"
        />
      </svg>
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
