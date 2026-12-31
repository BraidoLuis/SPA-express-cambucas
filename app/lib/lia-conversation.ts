import { classifyLia, contextualLiaQuestion, matchLiaOffers, normalizeLia, type LiaIntent, type LiaKnowledge, type LiaOffer } from "./lia-assistant";
import { spaToday } from "./lia-faq";

export type LiaConversation = {
  service?: string;
  serviceId?: string;
  professionalId?: string;
  date?: string;
  intent?: LiaIntent;
};

function addDays(date: string, amount: number) {
  const value = new Date(date + "T12:00:00Z");
  value.setUTCDate(value.getUTCDate() + amount);
  return value.toISOString().slice(0, 10);
}

export function liaRequestedDate(question: string, today: string) {
  const q = normalizeLia(question);
  if (/\bdepois de amanha\b/.test(q)) return addDays(today, 2);
  if (/\bamanha\b/.test(q)) return addDays(today, 1);
  if (/\bhoje\b/.test(q)) return today;
  const explicit = question.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/);
  if (explicit) {
    const year = explicit[3] ?? today.slice(0, 4);
    const date = `${year}-${explicit[2].padStart(2, "0")}-${explicit[1].padStart(2, "0")}`;
    const parsed = new Date(date + "T12:00:00Z");
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date && date >= today ? date : undefined;
  }
  const weekdays = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];
  const day = weekdays.findIndex((name) => new RegExp(`\\b${name}(?: feira)?\\b`).test(q));
  if (day >= 0) {
    const current = new Date(today + "T12:00:00Z").getUTCDay();
    const offset = (day - current + 7) % 7;
    return addDays(today, offset || (/\bproxima\b/.test(q) ? 7 : 0));
  }
  return undefined;
}

function mentionedProfessional(question: string, offers: LiaOffer[]) {
  const q = normalizeLia(question);
  const ids = [...new Set(offers.filter((offer) => {
    const first = normalizeLia(offer.professional).split(" ")[0];
    return first.length >= 4 && new RegExp(`\\b${first}\\b`).test(q);
  }).map((offer) => offer.professionalId))];
  return ids.length === 1 ? ids[0] : undefined;
}

// Only inherit context for short follow-ups. New topics replace the previous context.
export function resolveLiaTurn(question: string, previous: LiaConversation, knowledge?: LiaKnowledge) {
  const q = normalizeLia(question);
  const offers = knowledge?.offers ?? [];
  const today = knowledge?.today ?? spaToday();
  const date = liaRequestedDate(question, today);
  const dateFollowUp = Boolean(date && /^(e |para |pra |na |no |dia |em |e para |e na |e no |e dia )/.test(q + " ") &&
    /^(e )?(para |pra |na |no |dia |em )?(hoje|amanha|depois de amanha|domingo|segunda|terca|quarta|quinta|sexta|sabado|\d+)( feira)?$/.test(q));
  const shortDate = Boolean(date && /^(hoje|amanha|depois de amanha|domingo|segunda|terca|quarta|quinta|sexta|sabado)( feira)?$/.test(q));
  const professional = mentionedProfessional(question, offers);
  const professionalFollowUp = Boolean(previous.service && professional && /^e (com )?(a |o )?[a-z ]+$/.test(q) && q.split(" ").length <= 5);
  const followUp = Boolean(previous.service && (dateFollowUp || shortDate));
  const resolved = followUp ? `horários disponíveis para ${previous.service} ${question}` :
    professionalFollowUp ? `${previous.intent === "availability" ? "horários disponíveis para" : "informações sobre"} ${previous.service} ${question}` :
      contextualLiaQuestion(question, previous.service);
  const intent = classifyLia(resolved, offers);
  if (intent !== "service" && intent !== "availability" && intent !== "professionals") {
    return { question: resolved, context: intent === "greeting" || intent === "thanks" ? previous : {}, seed: undefined };
  }
  const matches = matchLiaOffers(resolved, offers);
  const serviceNames = [...new Set(matches.map((offer) => offer.service))];
  const service = serviceNames.length === 1 ? serviceNames[0] : undefined;
  const selectedProfessional = professional ?? (followUp ? previous.professionalId : undefined);
  const selected = service ? matches.find((offer) => !selectedProfessional || offer.professionalId === selectedProfessional) : undefined;
  const context: LiaConversation = {
    service,
    serviceId: selected?.serviceId,
    professionalId: selected?.professionalId === selectedProfessional ? selectedProfessional : undefined,
    date: date ?? (professionalFollowUp ? previous.date : undefined),
    intent,
  };
  return { question: resolved, context, seed: intent === "availability" ? context : undefined };
}
