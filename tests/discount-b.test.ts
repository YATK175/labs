import { describe, it, expect } from "vitest";
import { calcDiscountRate } from "../src/discount";

describe("calcDiscountRate", () => {
  // 1–3. Перевірка рівнів клієнтів
  it("повинен повертати 0 для basic", () => {
    expect(calcDiscountRate("basic", 1000)).toBe(0);
  });

  it("повинен повертати 0.05 для silver", () => {
    expect(calcDiscountRate("silver", 1000)).toBe(0.05);
  });

  it("повинен повертати 0.1 для gold", () => {
    expect(calcDiscountRate("gold", 1000)).toBe(0.1);
  });

  // 4–6. Перевірка меж subtotal
  it("не повинен додавати знижку при subtotal = 1999", () => {
    expect(calcDiscountRate("basic", 1999)).toBe(0);
  });

  it("не повинен додавати знижку при subtotal = 2000", () => {
    expect(calcDiscountRate("silver", 2000)).toBe(0.05);
  });

  it("повинен додавати 0.05 при subtotal = 2001", () => {
    expect(calcDiscountRate("basic", 2001)).toBe(0.05);
  });

  // 7–9. Перевірка промокодів
  it("повинен додавати промокод до базової знижки", () => {
    expect(calcDiscountRate("silver", 1000, 0.03)).toBe(0.08);
  });

  it("повинен додавати промокод до знижки за велике замовлення", () => {
    expect(calcDiscountRate("gold", 2500, 0.02)).toBe(0.17);
  });

  it("повинен використовувати промокод за замовчуванням 0", () => {
    expect(calcDiscountRate("basic", 1000)).toBe(0);
  });

  // 10–13. Перевірка максимального обмеження 0.25
  it("повинен повертати 0.25 при промокоді 0.24", () => {
    expect(calcDiscountRate("basic", 2001, 0.24)).toBe(0.25);
  });

  it("повинен повертати 0.25 при промокоді 0.25", () => {
    expect(calcDiscountRate("basic", 1000, 0.25)).toBe(0.25);
  });

  it("повинен обмежувати знижку до 0.25 при промокоді 0.30", () => {
    expect(calcDiscountRate("basic", 1000, 0.3)).toBe(0.25);
  });

  it("повинен обмежувати загальну знижку до 0.25", () => {
    expect(calcDiscountRate("gold", 2500, 0.15)).toBe(0.25);
  });

  // 14–15. Перевірка помилок та граничних значень
  it("повинен викидати INVALID_PROMO для від'ємного промокоду", () => {
    expect(() => calcDiscountRate("basic", 1000, -0.01)).toThrow(
      "INVALID_PROMO"
    );
  });

  it("повинен повертати приблизно 0.15 для gold при subtotal = 2001 без промокоду", () => {
    expect(calcDiscountRate("gold", 2001)).toBeCloseTo(0.15, 10);
  });
});
