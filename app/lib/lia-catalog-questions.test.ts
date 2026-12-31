import { describe, expect, it } from "vitest";
import { classifyLia, replyLia, type LiaKnowledge } from "./lia-assistant";

const knowledge: LiaKnowledge = {
  offers: [
    { serviceId: "1", service: "Massagem Relaxante", professionalId: "e", professional: "Eliane Cristina", price: 100 },
    { serviceId: "2", service: "Hidratação facial + Massagem facial", professionalId: "e", professional: "Eliane Cristina", price: 70 },
    { serviceId: "3", service: "Banho de gel", professionalId: "d", professional: "Dayanne Braido" },
    { serviceId: "4", service: "Alongamento Fibra de vidro", professionalId: "d", professional: "Dayanne Braido" },
  ],
};

describe("perguntas sobre o catálogo da Lia", () => {
  it.each([
    ["Quais serviços a Eliane tem?", "Eliane Cristina", "Massagem Relaxante"],
    ["Quais serviços a Dayanne tem?", "Dayanne Braido", "Banho de gel"],
    ["O que a Dayanne faz?", "Dayanne Braido", "Alongamento Fibra de vidro"],
  ])("lista os serviços da profissional em %s", (question, person, service) => {
    const reply = replyLia(question, knowledge);
    expect(reply.intent).toBe("professionals");
    expect(reply.answer).toContain(person);
    expect(reply.answer).toContain(service);
  });
  it("informa quem atende serviços com nomes abreviados", () => {
    const reply = replyLia("Quem faz massagem?", knowledge);
    expect(reply.answer).toContain("Massagem Relaxante: Eliane Cristina");
    expect(reply.answer).toContain("Massagem facial: Eliane Cristina");
  });
  it("pede para escolher quando uma referência curta tem várias opções", () => {
    const reply = replyLia("E a massagem?", knowledge);
    expect(reply.answer).toContain("Massagem Relaxante");
    expect(reply.answer).toContain("Massagem facial");
    expect(reply.answer).toContain("qual delas");
  });
  it("não inventa dados se o catálogo estiver indisponível", () => {
    expect(replyLia("Quais serviços a Eliane tem?").answer).toContain("Não consegui consultar");
  });
  it("continua recusando perguntas fora do SPA", () => {
    expect(classifyLia("Quem faz o campeonato de futebol?", knowledge.offers)).toBe("unknown");
  });
});
