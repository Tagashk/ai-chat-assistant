import "dotenv/config";

import { readFile } from "node:fs/promises";
import express from "express";
import cors from "cors";

import db from "./db/db.config.js";
import mainRouter from "./src/api/main.routes.js";
import { errorHandler } from "./src/middleware/error-handler.js";

const PORT = Number(process.env.PORT) || 4000;
// Comma-separated list of frontend URLs allowed to call the API.
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const app = express();

// Needed behind a hosting proxy so rate limiting sees the real visitor IP.
app.set("trust proxy", 1);
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "20kb" }));

// Database status, so problems are visible at /api/health without reading server logs.
const dbStatus = { ready: false, error: null };

app.get("/api/health", (req, res) => {
  if (dbStatus.ready) return res.json({ success: true, message: "OK" });
  res.status(503).json({ success: false, message: "Database not connected", error: dbStatus.error });
});
app.use("/api", mainRouter);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});
app.use(errorHandler);

// Creates the tables from db/schema.sql if they don't exist yet (safe to run on every start).
async function ensureSchema() {
  const sql = await readFile(new URL("./db/schema.sql", import.meta.url), "utf8");
  const statements = sql
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);
  for (const statement of statements) {
    await db.query(statement);
  }
}

// Connects to the database and creates the tables; retries every 30 seconds until it works.
async function connectDatabase() {
  try {
    const connection = await db.getConnection();
    connection.release();
    await ensureSchema();
    dbStatus.ready = true;
    dbStatus.error = null;
    console.log("connected to database, tables ready");
  } catch (error) {
    // Only the error code (e.g. ER_ACCESS_DENIED_ERROR) is shown publicly, never details or passwords.
    dbStatus.error = error.code || "DB_CONNECTION_FAILED";
    console.error("database connection failed:", error.code, error.message);
    setTimeout(connectDatabase, 30000);
  }
}

// Start the web server first, so the app stays reachable even if the database is not ready yet.
const server = app.listen(PORT, () => {
  console.log(`server is running on http://localhost:${PORT}`);
});
server.on("error", (err) => {
  console.error("server error:", err);
  process.exit(1);
});

connectDatabase();
