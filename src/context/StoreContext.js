import { createContext, useContext, useState, useEffect } from "react";
import { resolveStore } from "../helpers/resolveStore";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [storeConfig, setStoreConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    resolveStore()
      .then(cfg => setStoreConfig(cfg))
      .finally(() => setLoading(false));
  }, []);

  // Apply seller's colors as CSS variables on documentElement
  useEffect(() => {
    if (!storeConfig) return;
    const root = document.documentElement;
    if (storeConfig.primaryColor)   root.style.setProperty("--color-primary",   storeConfig.primaryColor);
    if (storeConfig.secondaryColor) root.style.setProperty("--color-secondary", storeConfig.secondaryColor);
  }, [storeConfig]);

  return (
    <StoreContext.Provider value={{ storeConfig, loading }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
