const API = process.env.REACT_APP_API_BASE;

function extractSlug() {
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
    // Strip port from full host before sending to API
    const host = window.location.host.replace(/:\d+$/, "");
    const res = await fetch(`${API}/public/store/resolve?host=${host}`);
    if (!res.ok) return null;
    const json = await res.json();
    // Handle our status:"000"/"091" envelope
    if (json.status === "000") return json.data;
    return null;
  } catch {
    return null;
  }
}
