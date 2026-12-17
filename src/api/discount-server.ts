import {
  createServer,
  type IncomingMessage,
  type Server,
  type ServerResponse,
} from "http";
import { Buffer } from "buffer";

import { calcDiscountRate, type Tier } from "../discount";

const allowedTiers = new Set<Tier>(["basic", "silver", "gold"]);

function sendJson(
  response: ServerResponse,
  statusCode: number,
  data: Record<string, unknown>,
): void {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });

  response.end(JSON.stringify(data));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function readJson(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];

  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  const raw = Buffer.concat(chunks).toString("utf8");

  if (!raw.trim()) {
    throw new SyntaxError("Empty request body");
  }

  return JSON.parse(raw) as unknown;
}

async function handleRequest(
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  if (request.method !== "POST" || request.url !== "/api/discount") {
    sendJson(response, 404, {
      error: "NOT_FOUND",
      message: "Endpoint not found",
    });
    return;
  }

  let body: unknown;

  try {
    body = await readJson(request);
  } catch {
    sendJson(response, 400, {
      error: "INVALID_JSON",
      message: "Request body must contain valid JSON",
    });
    return;
  }

  if (!isRecord(body)) {
    sendJson(response, 400, {
      error: "INVALID_INPUT",
      message: "Request body must be a JSON object",
    });
    return;
  }

  const { tier, subtotal, promo = 0 } = body;

  if (typeof tier !== "string" || !allowedTiers.has(tier as Tier)) {
    sendJson(response, 400, {
      error: "INVALID_TIER",
      message: "Tier must be basic, silver or gold",
    });
    return;
  }

  if (
    typeof subtotal !== "number" ||
    !Number.isFinite(subtotal) ||
    subtotal < 0
  ) {
    sendJson(response, 400, {
      error: "INVALID_SUBTOTAL",
      message: "Subtotal must be a non-negative number",
    });
    return;
  }

  if (typeof promo !== "number" || !Number.isFinite(promo)) {
    sendJson(response, 400, {
      error: "INVALID_PROMO",
      message: "Promo must be a finite number",
    });
    return;
  }

  try {
    const discountRate = calcDiscountRate(tier as Tier, subtotal, promo);

    sendJson(response, 200, {
      tier,
      subtotal,
      promo,
      discountRate,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_PROMO") {
      sendJson(response, 422, {
        error: "INVALID_PROMO",
        message: "Promo cannot be negative",
      });
      return;
    }

    sendJson(response, 500, {
      error: "INTERNAL_SERVER_ERROR",
      message: "Unexpected server error",
    });
  }
}

export function createDiscountServer(): Server {
  return createServer((request: IncomingMessage, response: ServerResponse) => {
    void handleRequest(request, response).catch(() => {
      if (!response.headersSent) {
        sendJson(response, 500, {
          error: "INTERNAL_SERVER_ERROR",
          message: "Unexpected server error",
        });
      }
    });
  });
}
