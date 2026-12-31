import { describe, expect, it } from "vitest";
import { classifyLia, replyLia, type LiaKnowledge } from "./lia-assistant";
import { liaRequestedDate, resolveLiaTurn } from "./lia-conversation";

const knowledge: LiaKnowledge = {
  today: "2027-01-04",
  offers: [
    { serviceId: "m1", service: "Massagem Relaxante", professionalId: "e", professional: "Eliane Cristina", price: 100 },
    { serviceId: "m2", service: "Massagem Relaxante", professionalId: "d", professional: "Dayanne Braido", price: 120 },
    { serviceId: "p1", service: "Limpeza de Pele", professionalId: "e", professional: "Eliane Cristina" },
  ],
};

describe("conversa contextual da Lia", () => {
  it("mantém serviço e data em perguntas sucessivas", () => {
    const first = resolveLiaTurn("Tem massagem relaxante com Eliane hoje?", {}, knowledge);
    expect(first.seed).toMatchObject({ serviceId: "m1", professionalId: "e", date: "2027-01-04" });
    const next = resolveLiaTurn("E amanhã?", first.context, knowledge);
    expect(next.seed).toMatchObject({ serviceId: "m1", professionalId: "e", date: "2027-01-05" });
    const third = resolveLiaTurn("E com a Dayanne?", next.context, knowledge);
    expect(third.seed).toMatchObject({ serviceId: "m2", professionalId: "d", date: "2027-01-05" });
  });
  it("troca de serviço sem herdar a profissional anterior", () => {
    const first = resolveLiaTurn("Massagem relaxante com Dayanne", {}, knowledge);
    const next = resolveLiaTurn("Quanto custa limpeza de pele?", first.context, knowledge);
    expect(next.context.service).toBe("Limpeza de Pele");
    expect(next.context.professionalId).toBeUndefined();
  });
  it("não usa contexto de serviço depois de mudar para outro assunto", () => {
    const first = resolveLiaTurn("Quanto custa massagem relaxante?", {}, knowledge);
    const outside = resolveLiaTurn("Qual o preço do bitcoin?", first.context, knowledge);
    expect(classifyLia(outside.question, knowledge.offers)).toBe("unknown");
    expect(outside.context).toEqual({});
    expect(resolveLiaTurn("E amanhã?", outside.context, knowledge).seed).toBeUndefined();
  });
  it("distingue reclamações, saudações e pedidos", () => {
    expect(classifyLia("Não gostei da massagem", knowledge.offers)).toBe("complaint");
    expect(replyLia("Fui mal atendida", knowledge).source?.href).toBe("/#contato");
    expect(classifyLia("Olá", knowledge.offers)).toBe("greeting");
    expect(classifyLia("Quero agendar massagem", knowledge.offers)).toBe("booking");
  });
  it("recusa assuntos externos mesmo com palavras de atendimento", () => {
    for (const question of ["Onde fica Paris?", "Qual o preço do carro?", "Tem previsão do tempo amanhã?"]) {
      expect(classifyLia(question, knowledge.offers)).toBe("unknown");
    }
  });
  it("valida datas e calcula o próximo dia da semana", () => {
    expect(liaRequestedDate("na sexta-feira", knowledge.today!)).toBe("2027-01-08");
    expect(liaRequestedDate("depois de amanhã", knowledge.today!)).toBe("2027-01-06");
    expect(liaRequestedDate("31/02/2027", knowledge.today!)).toBeUndefined();
    expect(liaRequestedDate("01/01/2027", knowledge.today!)).toBeUndefined();
  });
});
