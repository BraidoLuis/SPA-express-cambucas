export type ServiceCardTarget = {
  serviceId: string;
  professionalId: string;
};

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
