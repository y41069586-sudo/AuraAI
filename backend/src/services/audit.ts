import { db } from "../db/index.js";
import { id, now } from "../utils/ids.js";

export function audit(params: {
  userId?: string | null;
  action: string;
  entity?: string;
  ip?: string;
  meta?: Record<string, unknown>;
}) {
  db.prepare(
    `INSERT INTO audit_logs (id, user_id, action, entity, ip, meta, created_at)
     VALUES (@id, @user_id, @action, @entity, @ip, @meta, @created_at)`,
  ).run({
    id: id(),
    user_id: params.userId ?? null,
    action: params.action,
    entity: params.entity ?? null,
    ip: params.ip ?? null,
    meta: JSON.stringify(params.meta ?? {}),
    created_at: now(),
  });
}
