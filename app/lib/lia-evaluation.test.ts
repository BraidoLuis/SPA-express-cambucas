import { describe, expect, it } from "vitest";
import { availabilityQuestion, liaFaq } from "./lia-faq";
import { classifyLia, contextualLiaQuestion, replyLia, type LiaOffer } from "./lia-assistant";
import { liaCases } from "../../tests/lia-cases";
import { liaHoldout } from "../../tests/lia-holdout";

const offers: LiaOffer[] = ["Massagem Relaxante", "Limpeza de Pele", "Design de sobrancelha",
  "Banho de gel", "Alongamento Fibra de vidro", "Spa dos Pés"].map((service, index) => ({
  serviceId: String(index), service, professionalId: "test", professional: "Profissional de teste",
  duration: 60, price: 100,
}));

const legacyLabels: Record<string, string> = {
  Funcionamento: "hours", Endereço: "address", Pagamento: "payment",
  Cancelamento: "cancel", "Como agendar": "booking", "Serviços e preços": "services",
};

// Replica a decisão anterior de LiaChat.ask, incluindo a prioridade dos regex.
function legacyIntent(question: string) {
  const topic = liaFaq.find((entry) => entry.title === question || entry.terms.test(question.toLowerCase()));
  if ((!topic || topic.title === "Serviços e preços") && availabilityQuestion.test(question)) return "availability";
  return topic ? legacyLabels[topic.title] : "unknown";
}

describe("avaliação da Lia", () => {
  it("mede a classificação anterior com perguntas sintéticas", () => {
    const results = Object.entries(liaCases).flatMap(([expected, questions]) =>
      questions.map((question) => ({ expected, actual: legacyIntent(question) })));
    const correct = results.filter((item) => item.expected === item.actual).length;
    console.log("LIA_BASELINE", JSON.stringify({ correct, total: results.length }));
    expect(results.length).toBeGreaterThan(60);
  });
  it("classifica as perguntas com a nova lógica", () => {
    const results = Object.entries(liaCases).flatMap(([expected, questions]) =>
      questions.map((question) => ({ question, expected, actual: classifyLia(question, offers) })));
    const failures = results.filter((item) => item.expected !== item.actual);
    console.log("LIA_AFTER", JSON.stringify({ correct: results.length - failures.length, total: results.length, failures }));
    expect(failures).toEqual([]);
  });
  it("usa os valores do catálogo e não inventa dados quando indisponíveis", () => {
    const reply = replyLia("Quanto custa massagem relaxante?", { offers });
    expect(reply.answer).toContain("R$");
    expect(reply.answer).toContain("60 min");
    expect(replyLia("Quanto custa massagem relaxante?").answer).not.toContain("R$");
    expect(replyLia("Tem vaga amanhã?", { offers }).availability).toBe(true);
  });
  it("avalia uma segunda bateria de perguntas", () => {
    const results = Object.entries(liaHoldout).flatMap(([expected, questions]) =>
      questions.map((question) => ({ question, expected, actual: classifyLia(question, offers), legacy: legacyIntent(question) })));
    const failures = results.filter((item) => item.expected !== item.actual);
    console.log("LIA_SECOND", JSON.stringify({ before: results.filter((item) => item.expected === item.legacy).length,
      after: results.length - failures.length, total: results.length, failures }));
    expect(failures).toEqual([]);
  });
  it("resolve uma pergunta curta sobre o serviço anterior", () => {
    const question = contextualLiaQuestion("E quanto custa?", "Massagem Relaxante");
    expect(replyLia(question, { offers }).answer).toContain("R$");
    expect(contextualLiaQuestion("Onde fica?", "Massagem Relaxante")).toBe("Onde fica?");
  });
});
