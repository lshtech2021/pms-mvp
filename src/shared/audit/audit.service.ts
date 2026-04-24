import { Injectable } from '@nestjs/common';

export interface AuditLogEntry {
  actorId: string;
  actorRoles: string[];
  action: string;
  resource: string;
  resourceId?: string;
  detail?: Record<string, unknown>;
  ipAddress?: string;
  occurredAt?: Date;
}

/**
 * AuditService – records immutable audit log entries.
 *
 * TODO (Phase 1): Persist entries to a dedicated audit_logs table.
 * The table should be append-only (no UPDATE/DELETE permissions for the app user).
 */
@Injectable()
export class AuditService {
  async log(entry: AuditLogEntry): Promise<void> {
    // TODO: replace console output with DB persistence
    console.log('[AUDIT]', JSON.stringify({ ...entry, occurredAt: entry.occurredAt ?? new Date() }));
  }
}
