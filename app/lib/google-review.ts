const mapsSearch = "https://www.google.com/maps/search/?api=1&query=SPA%20Express%20Cambuc%C3%A1s%2C%20Avenida%20Dedo%20de%20Deus%201200%2C%20Guapimirim";

// A URL direta de avaliação pode ser obtida em Perfil da Empresa > Pedir avaliações.
export function googleReviewUrl() {
  const configured = process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL;
  if (!configured) return mapsSearch;
  try {
    const url = new URL(configured);
    const hosts = ["search.google.com", "www.google.com", "g.page", "maps.app.goo.gl", "goo.gl"];
    return url.protocol === "https:" && hosts.includes(url.hostname) ? url.href : mapsSearch;
  } catch {
    return mapsSearch;
  }
}
