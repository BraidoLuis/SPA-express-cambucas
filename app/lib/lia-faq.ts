export const liaFaq = [
  {
    title: "Funcionamento",
    terms: /funcionamento|que horas abre|que horas fecha|hor[aá]rio.*abre|hor[aá]rio.*fecha/,
    answer: "Os horários de funcionamento ficam na seção de contato da página inicial. Para saber se há vaga para um atendimento, use Ver horários.",
    source: { title: "Ver contato", href: "/#contato" },
  },
  {
    title: "Endereço",
    terms: /endere[cç]o|localiza|onde fica|como chegar/,
    answer: "O SPA fica na Estação Cambucás, em frente à Prefeitura de Guapimirim. O endereço é Avenida Dedo de Deus, 1200, 2º andar, Cantagalo, Guapimirim – RJ.",
    source: { title: "Ver localização", href: "/#localizacao" },
  },
  {
    title: "Pagamento",
    terms: /pagamento|pagar|cart[aã]o|pix|dinheiro|parcel/,
    answer: "O pagamento é feito no estabelecimento. Confirme com a equipe quais formas de pagamento estão disponíveis.",
    source: { title: "Ver Termos de Uso", href: "/termos-de-uso" },
  },
  {
    title: "Cancelamento",
    terms: /cancel|reagend|remarc|alterar.*hor[aá]rio/,
    answer: "Consulte os seus agendamentos na área da cliente. O cancelamento online depende da antecedência e das regras vigentes. Se precisar remarcar ou se a opção não aparecer, fale com a equipe.",
    source: { title: "Ver regras de cancelamento", href: "/termos-de-uso#cancelamentos" },
  },
  {
    title: "Como agendar",
    terms: /como.*agend|como.*reserv|fa[cç]o.*agend|quero.*agend|quero.*reserv|marcar/,
    answer: "Entre na área da cliente, escolha o serviço, a profissional e um horário disponível. A confirmação da reserva é feita nessa área.",
    source: { title: "Abrir agendamento", href: "/?access=client" },
  },
  {
    title: "Serviços e preços",
    terms: /servi[cç]o|cat[aá]logo|tratamento|pre[cç]o|valor|quanto custa|dura[cç][aã]o/,
    answer: "Conheça os tratamentos no catálogo. Os preços e a duração vigentes ficam na área da cliente e podem variar por profissional.",
    source: { title: "Conhecer serviços", href: "/#servicos" },
  },
] as const;

export const availabilityQuestion = /hor[aá]rios?|dispon[ií]|vaga|amanh[aã]|tem.{0,20}\b\d{1,2}(h|:\d{2})/i;

export function spaToday() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format();
}
