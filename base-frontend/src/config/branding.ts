/**
 * Global Branding Configuration
 * This will eventually be managed via an Admin GUI and stored in a database.
 * Changes here will propagate throughout the entire ecosystem.
 */

export const BRAND_CONFIG = {
  name: "Dr. Meet's Clinic",
  logo: "/common/drlogo.svg",
  theme: {
    // Primary brand color (Medical Blue)
    primary: "#0060B1",
    // Secondary brand color (Accent Blue or similar)
    secondary: "#00AEEF",
    // Neutral dark for typography
    textDark: "#231F20",
    // Neutral light/gray
    textMuted: "#6B7280",
  },
  typography: {
    fontFamily: "'Poppins', sans-serif",
  }
};
