export type ServiceCardTarget = {
  serviceId: string;
  professionalId: string;
  date?: string;
  time?: string;
};

const bookingIntentKey = "spa-lia-booking-intent";

export function saveLiaBookingIntent(target: ServiceCardTarget) {
  try { window.sessionStorage.setItem(bookingIntentKey, JSON.stringify(target)); } catch { /* Storage unavailable. */ }
}

export function takeLiaBookingIntent(): ServiceCardTarget | null {
  try {
    const raw = window.sessionStorage.getItem(bookingIntentKey);
    window.sessionStorage.removeItem(bookingIntentKey);
    if (!raw) return null;
    const value = JSON.parse(raw) as ServiceCardTarget;
    return typeof value.serviceId === "string" && typeof value.professionalId === "string" &&
      typeof value.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
      typeof value.time === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value.time) ? value : null;
  } catch { return null; }
}

export function serviceCardId(target: ServiceCardTarget) {
  return `service-${target.serviceId}-${target.professionalId}`;
}

export function focusServiceCard(target: ServiceCardTarget) {
  const card = document.getElementById(serviceCardId(target));
  if (!card) return false;
  card.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
  card.focus({ preventScroll: true });
  return true;
}
