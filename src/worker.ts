import "dotenv/config";
import { db } from "./db/client.js";
import { sql } from "drizzle-orm";
import { executeSyscall } from "./syscall/controller.js";
import { log } from "./utils/log.js";

async function tick() {
  // naive polling; good enough for v0
  const row = await db.execute(sql`
    update jobs
    set status='running', updated_at=now()
    where id = (
      select id from jobs where status='queued' order by id asc limit 1
    )
    returning *
  `);

  const job = (row as any).rows?.[0];
  if (!job) return;

  try {
    const out = await executeSyscall({
      action: job.action,
      args: job.args_json,
      context: job.context_json
    });

    await db.execute(sql`
      update jobs
      set status='succeeded', updated_at=now(), result_json=${JSON.stringify(out)}
      where id=${job.id}
    `);

    log.info({ jobId: job.id }, "job succeeded");
  } catch (e: any) {
    await db.execute(sql`
      update jobs
      set status='failed', updated_at=now(), error=${String(e?.message ?? e)}
      where id=${job.id}
    `);

    log.error({ jobId: job.id, err: e }, "job failed");
  }
}

setInterval(() => tick().catch(err => log.error(err)), 500);
log.info("worker started (polling jobs)");
