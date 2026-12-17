import { createDiscountServer } from "./discount-server";

const PORT = Number(process.env.PORT ?? 3001);
const HOST = process.env.HOST ?? "127.0.0.1";

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error("PORT must be a valid port number");
}

const server = createDiscountServer();

server.listen(PORT, HOST, () => {
  console.log(`Discount API running at http://${HOST}:${PORT}`);
});

server.on("error", (error: Error) => {
  console.error("API server error:", error);
  process.exitCode = 1;
});
