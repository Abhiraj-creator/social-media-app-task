import express from "express";
import path from "node:path";
import dotenv from "dotenv";
dotenv.config();
import { fileURLToPath } from "node:url";
import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDist = path.resolve(__dirname, "../../frontend/dist");

const app = express();
app.use(express.json({ limit: "8mb" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api", (_req, res) =>
  res.status(404).json({ message: "API route not found" }),
);
app.use(express.static(frontendDist));
app.get("/{*splat}", (_req, res) =>
  res.sendFile(path.join(frontendDist, "index.html")),
);
app.use(errorHandler);

export default app;
