const API = process.env.REACT_APP_API_BASE;

export function extractSlug() {
  const { hostname, search } = window.location;

  // Plain localhost — check ?store= query param as fallback
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    const params = new URLSearchParams(search);
    return params.get("store") || null;
  }

  // Subdomain-based: aminas-boutique.localhost OR aminas-boutique.kuluu-store.com
  // Take everything before the first dot
  const subdomain = hostname.split(".")[0];
  return subdomain || null;
}

export async function resolveStore() {
  const slug = extractSlug();
  if (!slug) return null;

  try {
    const host = window.location.host.replace(/:\d+$/, "");
    const url = `${API}/public/store/resolve?host=${host}`;
    console.log("[resolveStore] GET", url);
    const res = await fetch(url);
    console.log("[resolveStore] status", res.status);
    if (!res.ok) {
      const text = await res.text();
      console.error("[resolveStore] error body:", text);
      return null;
    }
    const json = await res.json();
    console.log("[resolveStore] response:", json);
    // Support both envelope formats: { status:"000" } and { success:true }
    if (json.status === "000" || json.success === true) return json.data;
    return null;
  } catch (err) {
    console.error("[resolveStore] fetch failed:", err);
    return null;
  }
}
