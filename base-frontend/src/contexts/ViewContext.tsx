import React, { createContext, useContext, useState, type ReactNode } from 'react';

export type ViewMode = 'tablet' | 'fullscreen';

interface ViewContextType {
  viewMode: ViewMode;
  isTablet: boolean;
  isFullScreen: boolean;
  setViewMode: (mode: ViewMode) => void;
  toggleFullScreen: () => void;
}

const ViewContext = createContext<ViewContextType | undefined>(undefined);

export const ViewProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [viewMode, setViewModeState] = useState<ViewMode>('tablet');

  const setViewMode = (mode: ViewMode) => {
    setViewModeState(mode);
  };

  const toggleFullScreen = () => {
    setViewModeState((prev) => (prev === 'tablet' ? 'fullscreen' : 'tablet'));
  };

  const isTablet = viewMode === 'tablet';
  const isFullScreen = viewMode === 'fullscreen';

  return (
    <ViewContext.Provider value={{
      viewMode,
      isTablet,
      isFullScreen,
      setViewMode,
      toggleFullScreen
    }}>
      {children}
    </ViewContext.Provider>
  );
};

export const useView = () => {
  const context = useContext(ViewContext);
  if (context === undefined) {
    throw new Error('useView must be used within a ViewProvider');
  }
  return context;
};
