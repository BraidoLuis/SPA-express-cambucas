import { massiveLiaPatterns } from "./lia-massive-patterns";

export type LiaIntent = "hours" | "address" | "payment" | "cancel" | "booking" |
  "availability" | "services" | "professionals" | "contact" | "account" |
  "service" | "care" | "greeting" | "thanks" | "complaint" | "identity" | "help" | "benefits" | "unknown";

export type LiaOffer = {
  serviceId: string;
  service: string;
  professionalId: string;
  professional: string;
  description?: string;
  category?: string;
  duration?: number;
  price?: number;
};

export type LiaKnowledge = {
  offers: LiaOffer[];
  today?: string;
  businessHours?: Record<string, { open: boolean | null; start: string | null; end: string | null }>;
};

export type LiaReply = {
  intent: LiaIntent;
  answer: string;
  source?: { title: string; href: string };
  availability?: boolean;
};

export function normalizeLia(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^a-z0-9:]+/g, " ").trim()
    .replace(/\b(vcs|vc)\b/g, "voces")
    .replace(/\b(hj)\b/g, "hoje")
    .replace(/\b(hrs|hs)\b/g, "horas")
    .replace(/\b(q|qrt)\b/g, "que");
}

const rules: [LiaIntent, RegExp][] = [
  ["care", /\b(gravida|gravidez|gestante|amamentando|alergia|alergica|ferida|lesao|infeccao|contraindicacao|doi|doer|doloroso|dor|medico|medicamento)\b/],
  ["cancel", /\b(cancel\w*|remarc\w*|reagend\w*|desmarc\w*|alterar meu horario|mudar meu horario)\b/],
  ["account", /\b(senha|login|logar|google|entrar na (minha |conta|area)|acessar (minha |a )?conta|criar (uma |a )?conta|cadastro|cadastrar)\b/],
  ["address", /\b(endereco|localizacao|localiza|onde (fica|ficam|e|voces ficam)|como chegar|mapa|prefeitura|cep)\b/],
  ["contact", /\b(whats\w*|zap|telefone|email|e mail|instagram|contato|falar com (a |uma )?(equipe|pessoa|atendente))\b/],
  ["payment", /\b(pix|cartao|dinheiro|parcel\w*|pagamento|pagar|pago|pagam|pagamentos)\b/],
  ["hours", /\b(funcionamento|funciona(m)? (aos?|no|na|a|em)|que horas (abre|fecha|voces abrem|voces fecham)|horario de (abrir|fechar)|horarios? de (abertura|fechamento)|ate que horas|dias (de|do) funcionamento|esta aberto|aberto hoje|abre (domingo|sabado|hoje|amanha))\b/],
  ["professionals", /\b(profissiona\w*|especialidade|quem (atende|faz|e a|e o|sao)|equipe)\b/],
  ["availability", /\b(vagas?|disponive\w*|disponibilidade|agenda|horarios? (livres?|disponive\w*)|tem horario|(?:tem|teria) .*\b(hoje|amanha)|as \d{1,2}h?\b|\d{1,2}h\b)\b/],
  ["booking", /\b(agend\w*|reserv\w*|marcar|marco|marcacao)\b/],
];

const ignored = new Set(["a", "o", "as", "os", "de", "da", "do", "das", "dos", "com", "em", "e", "um", "uma", "para", "pra", "por"]);
function words(value: string) {
  return normalizeLia(value).split(" ").filter((word) => word && !ignored.has(word));
}

function closeWord(a: string, b: string) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 2) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length] <= (Math.min(a.length, b.length) >= 8 ? 2 : 1);
}

export function matchLiaOffers(question: string, offers: LiaOffer[]) {
  const query = words(question);
  const scored = offers.map((offer) => {
    const name = words(offer.service);
    const matches = name.filter((word) => query.some((term) => closeWord(word, term))).length;
    return { offer, score: name.length && matches === name.length ? matches : 0 };
  }).filter((item) => item.score > 0);
  const best = Math.max(0, ...scored.map((item) => item.score));
  if (best) return scored.filter((item) => item.score === best).map((item) => item.offer);
  // Um nome abreviado só identifica um serviço quando não há ambiguidade.
  const partial = offers.filter((offer) => words(offer.service).some((word) =>
    word.length >= 5 && query.includes(word) && !["servico", "horario", "agenda"].includes(word)));
  return new Set(partial.map((offer) => normalizeLia(offer.service))).size === 1 ? partial : [];
}

export function findLiaProfessionals(question: string, offers: LiaOffer[]) {
  const query = words(question);
  return [...new Set(offers.map((offer) => offer.professional))].filter((name) => {
    const first = words(name)[0];
    return first && first.length >= 4 && query.includes(first);
  });
}

// A consulta abreviada pode apontar para vários serviços distintos.
// Retorne todos para que a resposta peça uma escolha quando houver ambiguidade.
export function findLiaServiceOptions(question: string, offers: LiaOffer[]) {
  const exact = matchLiaOffers(question, offers);
  if (exact.length) return exact;
  const query = words(question);
  const generic = new Set(["servico", "servicos", "horario", "horarios", "agenda", "precos", "valores", "profissional", "tratamento"]);
  const scored = offers.map((offer) => ({
    offer,
    score: words(offer.service).filter((word) => word.length >= 5 && !generic.has(word) &&
      query.some((term) => closeWord(word, term))).length,
  }));
  const best = Math.max(0, ...scored.map((item) => item.score));
  return best ? scored.filter((item) => item.score === best).map((item) => item.offer) : [];
}

export function classifyLia(question: string, offers: LiaOffer[] = []): LiaIntent {
  const q = normalizeLia(question);
  if (!q) return "unknown";
  // Reject clearly unrelated requests before matching broad words such as preço or horário.
  if (/\b(bitcoin|criptomoeda|acoes da bolsa|futebol|campeonato|placar|politica|eleicao|presidente|previsao do tempo|clima|receita de bolo|programacao|codigo python|capital da franca|horoscopo)\b/.test(q)) return "unknown";
  if (/\b(onde fica|localizacao de|endereco de) (paris|londres|lisboa|tokyo|a torre eiffel|o aeroporto)\b/.test(q)) return "unknown";
  if (/\b(preco|valor|quanto custa)\b.*\b(carro|apartamento|dolar|passagem aerea|bitcoin)\b/.test(q)) return "unknown";
  if (/\b(nao gostei|fiquei insatisfeit[ao]|estou insatisfeit[ao]|quero reclamar|fazer uma reclamacao|tive um problema no atendimento|mau atendimento|fui mal atendid[ao])\b/.test(q)) return "complaint";
  if (/\b(quem (e voce|e voces|e vc|e a lia)|qual (e )?(o )?(seu|teu) nome|como (voce|voces) se chama|se apresente|o que voce e)\b/.test(q)) return "identity";
  if (/\b(como (voce|voces) (pode|podem) (me )?ajudar|em que (voce|voces) (pode|podem) (me )?ajudar|o que (voce|voces) (faz|fazem|sabe fazer|pode fazer)|como (voce|voces) funciona[m]?)\b/.test(q)) return "help";
  if (/\b(pq|porque|por que|por qual motivo|vale a pena)\b.*\b(marcar|agendar|reservar|fazer|ir|escolher)\b.*\b(spa|servicos?|atendimento|sessao)\b/.test(q)) return "benefits";
  if (findLiaProfessionals(q, offers).length && /\b(servicos?|atende|atendem|faz|fazem|oferece|oferecem|especialidade|trabalha)\b/.test(q) &&
      !/\b(quanto custa|preco|valor|duracao|quanto tempo|agend\w*|horarios?|disponive\w*|vaga\w*)\b/.test(q)) return "professionals";
  for (const [intent, pattern] of rules) if (pattern.test(q)) return intent;
  for (const [intent, pattern] of massiveLiaPatterns) {
    if (intent !== "services" && pattern.test(q)) return intent;
  }
  if (/\b(obrigad\w*|valeu|agrade\w*|ajudou bastante)\b/.test(q)) return "thanks";
  if (findLiaServiceOptions(q, offers).length) return "service";
  for (const [intent, pattern] of massiveLiaPatterns) {
    if (intent === "services" && pattern.test(q)) return intent;
  }
  if (/\b(servicos?|catalogo|tratamentos?|procedimentos?|precos?|valores?|quanto custa|duracao)\b/.test(q)) return "services";
  if (/^(oi|ola|bom dia|boa tarde|boa noite|tudo bem)( lia)?$/.test(q)) return "greeting";
  return "unknown";
}

const contact = { title: "Ver contato", href: "/#contato" };
const catalog = { title: "Conhecer serviços", href: "/#servicos" };
const booking = { title: "Abrir agendamento", href: "/?access=client" };
const days = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export function replyLia(question: string, knowledge?: LiaKnowledge): LiaReply {
  const intent = classifyLia(question, knowledge?.offers);
  const answers: Record<Exclude<LiaIntent, "hours" | "service">, Omit<LiaReply, "intent">> = {
    address: { answer: "Estamos na Estação Cambucás, em frente à Prefeitura de Guapimirim. O endereço é Avenida Dedo de Deus, 1200, 2º andar, Cantagalo, Guapimirim – RJ.", source: { title: "Ver localização", href: "/#localizacao" } },
    payment: { answer: "O pagamento é feito no estabelecimento. Para confirmar se aceitamos uma forma específica, fale com a equipe.", source: contact },
    cancel: { answer: "Na área da cliente, consulte seus agendamentos para verificar a opção de cancelar. O prazo depende das regras vigentes. Para remarcar ou se a opção não aparecer, fale com a equipe.", source: { title: "Ver regras de cancelamento", href: "/termos-de-uso#cancelamentos" } },
    booking: { answer: "Na área da cliente, escolha o serviço, a profissional e um horário livre. Confira os dados e confirme por lá. Posso te levar até o agendamento.", source: booking },
    availability: { answer: "Posso consultar a agenda para você. Escolha o serviço, a profissional e a data abaixo. Os horários podem mudar até a confirmação.", availability: true },
    services: { answer: "Temos serviços de cuidado corporal, facial e de unhas. No catálogo você pode conferir as opções, valores e durações. Se quiser, me diga o nome de um serviço.", source: catalog },
    professionals: { answer: "Você pode ver as profissionais e os serviços de cada uma no catálogo. Para conferir quem atende um serviço específico, abra o agendamento.", source: catalog },
    contact: { answer: "Os canais de contato do SPA ficam na seção de contato. Lá você pode escolher como falar com a equipe.", source: contact },
    account: { answer: "Na área da cliente você pode entrar com e-mail e senha ou usar a opção Google. Se esqueceu a senha, procure a opção de recuperação de acesso.", source: { title: "Abrir área da cliente", href: "/?access=client" } },
    care: { answer: "Isso pode variar conforme sua pele e seu histórico. Para sua segurança, converse com a profissional antes do atendimento e procure orientação de saúde se houver gravidez, alergia, dor ou lesão.", source: contact },
    greeting: { answer: "Oi! Que bom ter você aqui. Posso ajudar com serviços, valores, localização e horários disponíveis. O que você gostaria de saber?" },
    thanks: { answer: "Por nada! Se precisar de mais alguma coisa sobre o SPA, estou por aqui." },
    complaint: { answer: "Sinto muito pela sua experiência. Para que a equipe possa entender e ajudar, use os canais de contato do SPA. Evite enviar dados sensíveis aqui.", source: contact },
    identity: { answer: "Eu sou a Lia, assistente virtual do SPA Express Cambucás. Posso ajudar você a conhecer os serviços e consultar informações e horários." },
    help: { answer: "Posso mostrar serviços, preços e duração do catálogo, informar quais profissionais atendem, orientar sobre agendamentos e ajudar a consultar horários livres. O que você gostaria de saber?" },
    benefits: { answer: "O SPA oferece cuidados corporais, faciais e de unhas com atendimento personalizado. Você pode conhecer as opções, comparar valores e duração e escolher um horário que se encaixe na sua rotina.", source: catalog },
    unknown: { answer: "Ainda não tenho informação suficiente para responder com segurança. Posso ajudar com serviços, preços, localização e horários. Para outras dúvidas, fale com a equipe.", source: contact },
  };
  if (!knowledge && ["services", "service", "professionals"].includes(intent)) {
    return { intent, answer: "Não consegui consultar o catálogo agora. Tente novamente ou confira os serviços pelo link.", source: catalog };
  }
  if (intent === "hours") {
    const hours = knowledge?.businessHours;
    const lines = hours ? days.flatMap((day, index) => {
      const entry = hours[String(index)];
      if (!entry || entry.open === null) return [];
      if (!entry.open) return [`${day} fechado`];
      const start = entry.start?.slice(0, 5), end = entry.end?.slice(0, 5);
      return [start && end ? `${day}: ${start} às ${end}` : `${day}: horário sob consulta`];
    }) : [];
    return { intent, answer: lines.length ? `Nosso funcionamento cadastrado é: ${lines.join("; ")}. Para vagas de atendimento, consulte a agenda.` : "Você encontra os horários de funcionamento na seção de contato. Para vagas de atendimento, use Ver horários.", source: contact };
  }
  if (intent === "professionals") {
    const offers = knowledge?.offers ?? [];
    const named = findLiaProfessionals(question, offers);
    const matches = findLiaServiceOptions(question, offers);
    if (named.length === 1 && matches.length && /\b(quem (atende|faz)|com)\b/.test(normalizeLia(question))) {
      const selected = matches.filter((offer) => offer.professional === named[0]);
      if (!selected.length) return { intent, answer: "Não encontrei esse serviço para essa profissional no catálogo atual.", source: catalog };
      return { intent, answer: `${named[0]} atende: ${[...new Set(selected.map((offer) => offer.service))].join(", ")}.`, source: catalog };
    }
    if (named.length === 1) {
      const services = [...new Set(offers.filter((offer) => offer.professional === named[0]).map((offer) => offer.service))];
      return { intent, answer: `${named[0]} atende: ${services.join(", ")}. Você pode consultar os horários no agendamento.`, source: catalog };
    }
    if (named.length > 1) return { intent, answer: "Encontrei mais de uma profissional com esse nome. Qual delas você quer consultar?", source: catalog };
    if (matches.length) {
      const grouped = new Map<string, Set<string>>();
      for (const offer of matches) {
        if (!grouped.has(offer.service)) grouped.set(offer.service, new Set());
        grouped.get(offer.service)!.add(offer.professional);
      }
      const lines = [...grouped].map(([service, names]) => `${service}: ${[...names].join(", ")}`);
      return { intent, answer: `No catálogo atual, ${lines.join("; ")}.`, source: catalog };
    }
    const requested = normalizeLia(question);
    const people = [...new Map((knowledge?.offers ?? []).map((offer) => [offer.professionalId, offer.professional])).values()];
    const person = people.find((name) => words(name).some((word) => word.length >= 5 && words(requested).includes(word)));
    if (person) {
      const services = [...new Set(knowledge!.offers.filter((offer) => offer.professional === person).map((offer) => offer.service))];
      return { intent, answer: `${person} atende: ${services.join(", ")}. Você pode consultar os horários no agendamento.`, source: catalog };
    }
  }
  if (intent === "service") {
    let matches = findLiaServiceOptions(question, knowledge?.offers ?? []);
    if (!matches.length) return { intent: "services", ...answers.services };
    const namedPeople = findLiaProfessionals(question, knowledge?.offers ?? []);
    if (namedPeople.length === 1) {
      matches = matches.filter((offer) => offer.professional === namedPeople[0]);
      if (!matches.length) return { intent, answer: "Não encontrei essa combinação de serviço e profissional no catálogo atual. Confira as opções no catálogo.", source: catalog };
    }
    const distinctServices = [...new Set(matches.map((offer) => offer.service))];
    if (distinctServices.length > 1) {
      return { intent, answer: `Encontrei estas opções: ${distinctServices.join(", ")}. Sobre qual delas você quer saber?`, source: catalog };
    }
    const first = matches[0];
    const variants = matches.map((offer) => {
      const price = typeof offer.price === "number" && Number.isFinite(offer.price)
        ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(offer.price) : null;
      return [offer.professional, price, offer.duration ? `${offer.duration} min` : null].filter(Boolean).join(" · ");
    });
    return { intent, answer: `${first.service}.${first.description ? " " + first.description : ""} ${variants.join("; ")}. Valores e duração podem variar conforme a profissional.`, source: catalog };
  }
  return { intent, ...answers[intent] };
}

export function contextualLiaQuestion(question: string, previousService: string | undefined) {
  const q = normalizeLia(question);
  if (previousService && /^(e )?(quanto custa|qual (o )?(preco|valor|tempo|duracao)|quanto tempo (demora|dura)|como funciona|quem (faz|atende))$/.test(q)) {
    return `${question} ${previousService}`;
  }
  return question;
}
