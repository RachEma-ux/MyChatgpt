import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { routes } from "./routes/index.js";
import { attachUser } from "./auth/middleware.js";
import { log } from "./utils/log.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use(pinoHttp({ logger: log }));

// Attach authenticated user to all requests (non-blocking)
app.use(attachUser);

// Serve static HTML pages (login, dashboard)
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use(routes);

// Redirect root to dashboard (or login if not authed)
app.get("/", (_req, res) => res.redirect("/dashboard.html"));

const port = Number(process.env.PORT || 3001);
app.listen(port, () => log.info({ port }, "syscall service started"));
