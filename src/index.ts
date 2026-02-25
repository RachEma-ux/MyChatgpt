import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { routes } from "./routes/index.js";
import { log } from "./utils/log.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use(pinoHttp({ logger: log }));

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use(routes);

const port = Number(process.env.PORT || 3001);
app.listen(port, () => log.info({ port }, "syscall service started"));
