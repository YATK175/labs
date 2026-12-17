import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type Server } from "node:http";
import { type AddressInfo } from "node:net";

import { createDiscountServer } from "../../src/api/discount-server";

describe("Discount API", () => {
  let server: Server;
  let baseUrl = "";

  beforeAll(async () => {
    server = createDiscountServer();

    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);

      server.listen(0, "127.0.0.1", () => {
        const address = server.address();

        if (!address || typeof address === "string") {
          reject(new Error("Cannot determine server address"));
          return;
        }

        baseUrl = `http://127.0.0.1:${(address as AddressInfo).port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    if (server.listening) {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }
  });

  async function postDiscount(body: unknown): Promise<Response> {
    return fetch(`${baseUrl}/api/discount`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
  }

  it("повинен повертати 0 для basic", async () => {
    const response = await postDiscount({
      tier: "basic",
      subtotal: 1000,
    });

    const data = (await response.json()) as {
      discountRate: number;
    };

    expect(response.status).toBe(200);
    expect(data.discountRate).toBe(0);
  });

  it("повинен повертати 0.05 для silver", async () => {
    const response = await postDiscount({
      tier: "silver",
      subtotal: 1000,
    });

    const data = (await response.json()) as {
      discountRate: number;
    };

    expect(response.status).toBe(200);
    expect(data.discountRate).toBeCloseTo(0.05);
  });

  it("повинен повертати 0.1 для gold", async () => {
    const response = await postDiscount({
      tier: "gold",
      subtotal: 1000,
    });

    const data = (await response.json()) as {
      discountRate: number;
    };

    expect(response.status).toBe(200);
    expect(data.discountRate).toBeCloseTo(0.1);
  });

  it("повинен застосовувати бонус при subtotal 1999", async () => {
    const response = await postDiscount({
      tier: "basic",
      subtotal: 1999,
    });

    const data = (await response.json()) as {
      discountRate: number;
    };

    expect(response.status).toBe(200);
    expect(data.discountRate).toBe(0);
  });

  it("повинен застосовувати бонус при subtotal 2000", async () => {
    const response = await postDiscount({
      tier: "basic",
      subtotal: 2000,
    });

    const data = (await response.json()) as {
      discountRate: number;
    };

    expect(response.status).toBe(200);
    expect(data.discountRate).toBeCloseTo(0.05);
  });

  it("повинен додавати промокод до знижки", async () => {
    const response = await postDiscount({
      tier: "silver",
      subtotal: 1000,
      promo: 0.05,
    });

    const data = (await response.json()) as {
      discountRate: number;
    };

    expect(response.status).toBe(200);
    expect(data.discountRate).toBeCloseTo(0.1);
  });

  it("не повинен перевищувати максимальну знижку 0.25", async () => {
    const response = await postDiscount({
      tier: "gold",
      subtotal: 2500,
      promo: 0.3,
    });

    const data = (await response.json()) as {
      discountRate: number;
    };

    expect(response.status).toBe(200);
    expect(data.discountRate).toBeCloseTo(0.25);
  });

  it("повинен повертати 422 для від'ємного промокоду", async () => {
    const response = await postDiscount({
      tier: "basic",
      subtotal: 1000,
      promo: -0.01,
    });

    const data = (await response.json()) as {
      error: string;
    };

    expect(response.status).toBe(422);
    expect(data.error).toBe("INVALID_PROMO");
  });

  it("повинен відхиляти невідомий рівень клієнта", async () => {
    const response = await postDiscount({
      tier: "platinum",
      subtotal: 1000,
    });

    expect(response.status).toBe(400);
  });

  it("повинен відхиляти від'ємну суму замовлення", async () => {
    const response = await postDiscount({
      tier: "basic",
      subtotal: -100,
    });

    expect(response.status).toBe(400);
  });

  it("повинен відхиляти текст замість промокоду", async () => {
    const response = await postDiscount({
      tier: "basic",
      subtotal: 1000,
      promo: "invalid",
    });

    expect(response.status).toBe(400);
  });

  it("повинен відхиляти некоректний JSON", async () => {
    const response = await fetch(`${baseUrl}/api/discount`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: "{invalid-json",
    });

    const data = (await response.json()) as {
      error: string;
    };

    expect(response.status).toBe(400);
    expect(data.error).toBe("INVALID_JSON");
  });

  it("повинен повертати 404 для невідомого маршруту", async () => {
    const response = await fetch(`${baseUrl}/api/unknown`, {
      method: "POST",
    });

    expect(response.status).toBe(404);
  });
});
