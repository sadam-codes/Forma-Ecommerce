// Uploaded image paths stay portable across local and deployed API hosts.
export function resolveImageUrl(value: string): string {
  try {
    const url = new URL(value, window.location.origin);
    const prefix = "/api/v1/products/images/";
    if (url.pathname.startsWith(prefix)) {
      const apiBase = (import.meta.env.VITE_API_URL || "/api/v1").replace(/\/$/, "");
      return `${apiBase}/products/images/${url.pathname.slice(prefix.length)}`;
    }
  } catch {
    // Leave external or browser-generated previews unchanged.
  }
  return value;
}
