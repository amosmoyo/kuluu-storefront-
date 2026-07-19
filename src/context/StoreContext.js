import { createContext, useContext, useState, useEffect } from "react";
import { resolveStore, extractSlug } from "../helpers/resolveStore";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [storeConfig, setStoreConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  // slug is extracted synchronously from the URL — available immediately
  const [slug] = useState(() => extractSlug());

  useEffect(() => {
    if (!slug) { setLoading(false); return; }
    resolveStore()
      .then(cfg => setStoreConfig(cfg))
      .finally(() => setLoading(false));
  }, [slug]);

  // Apply seller's colors as CSS variables on documentElement
  useEffect(() => {
    if (!storeConfig) return;
    console.log("[StoreContext] store config received:", storeConfig);
    console.log("[StoreContext] applying colors →", {
      primaryColor:   storeConfig.primaryColor   || "(not set)",
      secondaryColor: storeConfig.secondaryColor || "(not set)",
    });
    const root = document.documentElement;
    if (storeConfig.primaryColor)   root.style.setProperty("--color-primary",   storeConfig.primaryColor);
    if (storeConfig.secondaryColor) root.style.setProperty("--color-secondary", storeConfig.secondaryColor);
  }, [storeConfig]);

  return (
    <StoreContext.Provider value={{ storeConfig, slug, loading }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
