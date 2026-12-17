import { describe, it, expect } from "vitest";
import { calcDiscountRate } from "../src/discount";

describe("calcDiscountRate", () => {
  describe("Базові знижки за рівнем клієнта", () => {
    it("повинна повертати 0 для basic", () => {
      expect(calcDiscountRate("basic", 1000)).toBe(0);
    });

    it("повинна повертати 0.05 для silver", () => {
      expect(calcDiscountRate("silver", 1000)).toBe(0.05);
    });

    it("повинна повертати 0.1 для gold", () => {
      expect(calcDiscountRate("gold", 1000)).toBe(0.1);
    });
  });

  describe("Додаткова знижка за суму замовлення", () => {
    it("додає 0.05 при subtotal більше 2000", () => {
      expect(calcDiscountRate("basic", 2001)).toBe(0.05);
    });

    it("не додає знижку при subtotal рівно 2000", () => {
      expect(calcDiscountRate("basic", 2000)).toBe(0);
    });

    it("поєднує рівень клієнта та суму замовлення", () => {
      expect(calcDiscountRate("silver", 3000)).toBe(0.1);
    });
  });

  describe("Промокод", () => {
    it("додає знижку за промокодом", () => {
      expect(calcDiscountRate("basic", 1000, 0.1)).toBe(0.1);
    });

    it("враховує промокод разом із рівнем клієнта", () => {
      expect(calcDiscountRate("silver", 1000, 0.05)).toBe(0.1);
    });

    it("викидає помилку при від'ємному промокоді", () => {
      expect(() => calcDiscountRate("basic", 1000, -0.01)).toThrow(
        "INVALID_PROMO"
      );
    });

    it("дозволяє промокод зі значенням 0", () => {
      expect(calcDiscountRate("basic", 1000, 0)).toBe(0);
    });
  });

  describe("Обмеження максимальної знижки", () => {
    it("не перевищує 25%", () => {
      expect(calcDiscountRate("gold", 3000, 0.2)).toBe(0.25);
    });

    it("повертає максимум 25%, якщо сума знижок перевищує ліміт", () => {
      expect(calcDiscountRate("gold", 3000, 0.5)).toBe(0.25);
    });

    it("повертає рівно 25%, якщо сума знижок дорівнює ліміту", () => {
      expect(calcDiscountRate("gold", 3000, 0.1)).toBe(0.25);
    });
  });
});
