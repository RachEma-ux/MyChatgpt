import { Router } from "express";
import { executeSyscall } from "../syscall/controller.js";

export const syscallRouter = Router();

/**
 * POST /syscall/execute
 * Body: { action, args, context }
 */
syscallRouter.post("/execute", async (req, res) => {
  try {
    const out = await executeSyscall(req.body);
    res.json({ ok: true, ...out });
  } catch (e: any) {
    res.status(400).json({ ok: false, error: e?.message ?? String(e) });
  }
});
