import type { LiaIntent } from "./lia-assistant";

// Adaptations to Brazilian Portuguese and SPA terminology of patterns in
// Amazon MASSIVE 1.0 (pt-PT). See docs/lia-massive-attribution.md.
export const massiveLiaPatterns: [LiaIntent, RegExp][] = [
  // calendar_query: 1137, 3423, 4293, 6285
  ["availability", /\b(quais (sao|seriam) (os )?(proximos |outros )?(horarios|slots) (para|de|da|do|com|que)|que (horas|horario) (tem|sobra|resta)|tem algum horario|sobrou (algum )?horario|quando (posso|consigo) (ir|ser atendid[ao])|qual o proximo horario)\b/],
  // calendar_query: 1274, 2042, interpreted only with explicit SPA booking terms.
  ["availability", /\b(tem|teria|terao|ha|havera|existe|sobrou)\b.*\b(encaixe|vaga|horario vago|horario livre)\b/],
  ["booking", /\b(ver|consultar|conferir|confirmar|mostrar)\b.*\b(meu|meus|minha|minhas)\b.*\b(agendamento\w*|consulta\w*|horario\w*|marcacao\w*)\b/],
  // general_greet: 45, 167, 304, 786
  ["greeting", /^(oi oi|ola ola|ola como vai|oi como vai|como voce esta|como vai|ola tudo bem|oi tudo bem)( lia)?$/],
  // email_querycontact: 15690, 15754, 15774
  ["contact", /\b(qual (e )?(o )?(numero|endereco) (de |do |da )?(telefone|whatsapp|email)|numero (da empresa|do spa|do estabelecimento))\b/],
  // qa_definition: 12954, 12958, limited to questions about the SPA.
  ["services", /\b(o que significa|o que e|para que serve|me explica|me explique|explique)\b.*\b(tratamento|procedimento|servico|estetica)\b/],
];
