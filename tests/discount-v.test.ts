import { describe, it, expect } from "vitest";
import { calcDiscountRate } from "../src/discount";

describe("calcDiscountRate", () => {
  it("1. Повинен повертати 0 для basic", () => {
    expect(calcDiscountRate("basic", 1000, 0)).toBe(0);
  });

  it("2. Повинен повертати 0.05 для silver", () => {
    expect(calcDiscountRate("silver", 1000, 0)).toBeCloseTo(0.05);
  });

  it("3. Повинен повертати 0.10 для gold", () => {
    expect(calcDiscountRate("gold", 1000, 0)).toBeCloseTo(0.1);
  });

  it("4. Не повинен нараховувати бонус при subtotal 1999", () => {
    expect(calcDiscountRate("basic", 1999, 0)).toBe(0);
  });

  it("5. Повинен нараховувати бонус при subtotal 2000", () => {
    expect(calcDiscountRate("basic", 2000, 0)).toBeCloseTo(0.05);
  });

  it("6. Повинен нараховувати бонус при subtotal 2001", () => {
    expect(calcDiscountRate("basic", 2001, 0)).toBeCloseTo(0.05);
  });

  it("7. Повинен повертати 0.10 для silver при subtotal 2000", () => {
    expect(calcDiscountRate("silver", 2000, 0)).toBeCloseTo(0.1);
  });

  it("8. Повинен повертати 0.15 для gold при subtotal 2000", () => {
    expect(calcDiscountRate("gold", 2000, 0)).toBeCloseTo(0.15);
  });

  it("9. Повинен додавати промокод до basic", () => {
    expect(calcDiscountRate("basic", 1000, 0.05)).toBeCloseTo(0.05);
  });

  it("10. Повинен додавати промокод до silver", () => {
    expect(calcDiscountRate("silver", 1000, 0.05)).toBeCloseTo(0.1);
  });

  it("11. Повинен додавати промокод до gold", () => {
    expect(calcDiscountRate("gold", 1000, 0.05)).toBeCloseTo(0.15);
  });

  it("12. Повинен повертати 0.24 для promo 0.24", () => {
    expect(calcDiscountRate("basic", 1000, 0.24)).toBeCloseTo(0.24);
  });

  it("13. Повинен повертати 0.25 для promo 0.25", () => {
    expect(calcDiscountRate("basic", 1000, 0.25)).toBeCloseTo(0.25);
  });

  it("14. Повинен обмежувати promo 0.30 максимальною знижкою 0.25", () => {
    expect(calcDiscountRate("basic", 1000, 0.3)).toBeCloseTo(0.25);
  });

  it("15. Повинен обмежувати загальну знижку gold до 0.25", () => {
    expect(calcDiscountRate("gold", 2001, 0.3)).toBeCloseTo(0.25);
  });

  it("16. Повинен викликати INVALID_PROMO для від'ємного промокоду", () => {
    expect(() => calcDiscountRate("basic", 1000, -0.01)).toThrow(
      "INVALID_PROMO"
    );
  });

  it("17. Повинен використовувати promo за замовчуванням (0)", () => {
    expect(calcDiscountRate("basic", 1000)).toBe(0);
  });

  it("18. Повинен обмежувати silver + promo 0.24 до 0.25", () => {
    expect(calcDiscountRate("silver", 1000, 0.24)).toBeCloseTo(0.25);
  });

  it("19. Повинен обмежувати gold + promo 0.24 до 0.25", () => {
    expect(calcDiscountRate("gold", 1000, 0.24)).toBeCloseTo(0.25);
  });

  it("20. Повинен обмежувати silver + promo 0.25 до 0.25", () => {
    expect(calcDiscountRate("silver", 1000, 0.25)).toBeCloseTo(0.25);
  });

  it("21. Повинен обмежувати gold + promo 0.25 до 0.25", () => {
    expect(calcDiscountRate("gold", 1000, 0.25)).toBeCloseTo(0.25);
  });
});
