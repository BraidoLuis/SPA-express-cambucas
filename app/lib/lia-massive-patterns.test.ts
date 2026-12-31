import { describe, expect, it } from "vitest";
import { classifyLia, replyLia, type LiaIntent } from "./lia-assistant";

describe("padrões adaptados do MASSIVE", () => {
  const cases: [string, LiaIntent][] = [
    ["Quais são os próximos horários para massagem?", "availability"],
    ["Que horas tem para amanhã?", "availability"],
    ["Sobrou algum horário com a Eliane?", "availability"],
    ["Quando consigo ser atendida?", "availability"],
    ["Oi oi", "greeting"],
    ["Olá como vai?", "greeting"],
    ["Qual o número do telefone?", "contact"],
    ["Quero cancelar meu agendamento", "cancel"],
    ["O que significa esse procedimento?", "services"],
    ["Quais são os próximos jogos de futebol?", "unknown"],
    ["A que horas é o show do artista?", "unknown"],
  ];
  it.each(cases)("classifica %s", (question, expected) => {
    expect(classifyLia(question)).toBe(expected);
  });
  it("não inventa uma vaga ao reconhecer uma consulta", () => {
    const reply = replyLia("Sobrou algum horário com a Eliane?");
    expect(reply.availability).toBe(true);
    expect(reply.answer).toContain("consultar");
  });
});
