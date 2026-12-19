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

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "OK" });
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

async function startServer() {
  try {
    const connection = await db.getConnection();
    connection.release();
    console.log("connected to database");
    await ensureSchema();
    console.log("database tables ready");

    const server = app.listen(PORT, () => {
      console.log(`server is running on http://localhost:${PORT}`);
    });
    server.on("error", (err) => {
      console.error("server error:", err);
      process.exit(1);
    });
  } catch (error) {
    console.error("error starting server:", error.message);
    process.exit(1);
  }
}

startServer();
