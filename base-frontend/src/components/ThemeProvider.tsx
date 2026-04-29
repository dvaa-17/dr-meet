import React, { useEffect } from 'react';
import { BRAND_CONFIG } from '../config/branding';

interface ThemeProviderProps {
  children: React.ReactNode;
}

/**
 * ThemeProvider
 * Injects branding configuration into CSS variables and manages global styles.
 * This ensures that changing BRAND_CONFIG updates the entire app immediately.
 */
const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  useEffect(() => {
    const root = document.documentElement;
    
    // Inject Theme Colors
    root.style.setProperty('--brand-primary', BRAND_CONFIG.theme.primary);
    root.style.setProperty('--brand-secondary', BRAND_CONFIG.theme.secondary);
    root.style.setProperty('--brand-text-dark', BRAND_CONFIG.theme.textDark);
    root.style.setProperty('--brand-text-muted', BRAND_CONFIG.theme.textMuted);
    
    // Inject Typography
    root.style.setProperty('--brand-font', BRAND_CONFIG.typography.fontFamily);
    
    // Update Page Title
    document.title = BRAND_CONFIG.name;
    
  }, []);

  return <>{children}</>;
};

export default ThemeProvider;
