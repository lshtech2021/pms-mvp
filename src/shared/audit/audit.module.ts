import { Module } from '@nestjs/common';
import { AuditService } from './audit.service';

/**
 * AuditModule – provides AuditService for recording compliance-critical actions.
 *
 * Extension points:
 *   - Add AuditLogEntity and persist to a dedicated append-only table.
 *   - Stream audit entries to an external SIEM via the outbox.
 */
@Module({
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
