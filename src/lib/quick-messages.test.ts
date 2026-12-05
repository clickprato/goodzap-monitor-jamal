import { describe, expect, it } from "vitest";
import { applyQuickMessage, validateQuickMessage } from "./quick-messages";

describe("mensagens frequentes", () => {
  it("substitui o texto já digitado", () => {
    expect(applyQuickMessage("rascunho antigo", { texto: "Nossa chave PIX é 123" })).toBe("Nossa chave PIX é 123");
  });
  it("exige título e texto", () => {
    expect(() => validateQuickMessage({ titulo: " ", texto: "x", ordem: 0 })).toThrow();
    expect(() => validateQuickMessage({ titulo: "PIX", texto: "  ", ordem: 0 })).toThrow();
  });
  it("limita o título a 60 caracteres", () => {
    expect(() => validateQuickMessage({ titulo: "a".repeat(61), texto: "x", ordem: 0 })).toThrow();
  });
});
