import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  DEFAULT_SITE_SETTINGS,
  DEFAULT_MENU_ITEMS,
  MENU_CATEGORIES,
  fetchSiteContent,
  persistSiteSettings,
  upsertMenuItem,
  removeMenuItem,
  seedDefaultMenuToSupabase
} from '../lib/siteContentService';

const SiteContentContext = createContext({
  settings: DEFAULT_SITE_SETTINGS,
  menuItems: DEFAULT_MENU_ITEMS,
  menuCategories: MENU_CATEGORIES,
  loading: false,
  refreshContent: async () => {},
  updateSettings: async () => {},
  saveMenuItem: async () => {},
  deleteMenuItem: async () => {},
  resetDefaultMenu: async () => {}
});

export function SiteContentProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SITE_SETTINGS);
  const [menuItems, setMenuItems] = useState(DEFAULT_MENU_ITEMS);
  const [loading, setLoading] = useState(true);

  const refreshContent = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchSiteContent();
      setSettings(data.settings);
      setMenuItems(data.menuItems);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  const updateSettings = async (nextSettings) => {
    const saved = await persistSiteSettings(nextSettings);
    setSettings(saved);
    return saved;
  };

  const saveMenuItem = async (item) => {
    const saved = await upsertMenuItem(item);
    setMenuItems(prev => {
      const exists = prev.some(m => m.id === saved.id);
      const next = exists ? prev.map(m => (m.id === saved.id ? saved : m)) : [...prev, saved];
      return [...next].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    });
    return saved;
  };

  const deleteMenuItem = async (id) => {
    await removeMenuItem(id);
    setMenuItems(prev => prev.filter(m => m.id !== id));
  };

  const resetDefaultMenu = async () => {
    const seeded = await seedDefaultMenuToSupabase();
    setMenuItems(seeded);
    return seeded;
  };

  return (
    <SiteContentContext.Provider
      value={{
        settings,
        menuItems,
        menuCategories: MENU_CATEGORIES,
        loading,
        refreshContent,
        updateSettings,
        saveMenuItem,
        deleteMenuItem,
        resetDefaultMenu
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}
