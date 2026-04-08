import { Hono } from "hono";
import { serve } from "@hono/node-server";
import "dotenv/config";
import proceduresRoutes from "./routes/procedures.js";
import categoriesRoutes from "./routes/categories.js";

const app = new Hono();

// ============================================
// CORS MIDDLEWARE
// ============================================
app.use("*", async (c, next) => {
  const origin = c.req.header("Origin");
  c.header("Access-Control-Allow-Origin", origin || "*");
  c.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");
  c.header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
  c.header("Access-Control-Allow-Credentials", "true");

  if (c.req.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }
  await next();
});

// ============================================
// HEALTH CHECK
// ============================================
app.get("/health", (c) => {
  return c.json({
    success: true,
    service: "procedure-api",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    endpoints: [
      "GET  /api/procedures",
      "GET  /api/procedures/:id",
      "POST /api/procedures",
      "PUT  /api/procedures/:id",
      "DELETE /api/procedures/:id",
      "POST /api/procedures/:id/execute",
      "GET  /api/categories",
      "POST /api/categories",
      "PUT  /api/categories/:id",
      "DELETE /api/categories/:id",
    ],
  });
});

// ============================================
// ROUTES
// ============================================
app.route("/", proceduresRoutes);
app.route("/", categoriesRoutes);

// ============================================
// ERROR & NOT FOUND
// ============================================
app.onError((err, c) => {
  console.error("❌ Error:", err);
  return c.json({ success: false, error: "Internal server error" }, 500);
});

app.notFound((c) => {
  return c.json({ success: false, error: "Route not found", path: c.req.path }, 404);
});

// ============================================
// START
// ============================================
const port = Number(process.env.PORT) || 4000;
console.log(`🚀 Procedure API running on port ${port}`);
console.log(`💚 Health: http://localhost:${port}/health`);
console.log(`📋 API:    http://localhost:${port}/api/procedures`);

serve({ fetch: app.fetch, port });
