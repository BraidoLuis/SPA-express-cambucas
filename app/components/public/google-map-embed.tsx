const MAP_EMBED_URL =
  "https://www.google.com/maps?q=Spa%20Express%20Cambuc%C3%A1s%2C%20Avenida%20Dedo%20de%20Deus%2C%201200%20%E2%80%93%202%C2%BA%20Andar%20%E2%80%93%20Cantagalo%2C%20Guapimirim%20%E2%80%93%20RJ%2C%2025945-412&output=embed";

export function GoogleMapEmbed() {
  return (
    <div className="map-frame">
      <iframe
        title="Localização do SPA Express Cambucás na Estação Cambucás"
        src={MAP_EMBED_URL}
        loading="eager"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <small className="map-provider-notice">Mapa fornecido pelo Google Maps.</small>
    </div>
  );
}
