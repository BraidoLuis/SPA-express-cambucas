import { describe, expect, it } from "vitest";
import { classifyLia, replyLia, type LiaIntent } from "./lia-assistant";

describe("apresentação da Lia", () => {
  const cases: [string, LiaIntent][] = [
    ["Quem é você?", "identity"],
    ["Qual seu nome?", "identity"],
    ["Como vc se chama?", "identity"],
    ["como vc pode me ajudar?", "help"],
    ["Em que você pode me ajudar?", "help"],
    ["O que você faz?", "help"],
    ["Pq eu deveria marcar um serviço no SPA?", "benefits"],
    ["Por que vale a pena agendar no SPA?", "benefits"],
  ];
  it.each(cases)("responde a %s", (question, intent) => {
    expect(classifyLia(question)).toBe(intent);
    expect(replyLia(question).answer).not.toContain("Ainda não tenho");
  });
  it("preserva dúvidas de cancelamento", () => {
    expect(classifyLia("Por que cancelar meu agendamento?")).toBe("cancel");
  });
});
