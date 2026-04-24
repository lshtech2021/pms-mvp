import { Injectable, Logger } from '@nestjs/common';

/**
 * ReconciliationWorker – stub for the offline transaction reconciliation worker.
 *
 * Responsibilities (to be implemented in Phase 2):
 *   1. Pull offline transaction logs pushed by reconnected kiosk HAL agents.
 *   2. Validate each log entry against cloud state (no duplicate card issuances, etc.).
 *   3. Apply compensating state transitions (confirm check-in, post charges to ledger).
 *   4. Emit reconciliation.completed or reconciliation.conflict domain events.
 *
 * Conflict resolution rules:
 *   - Cloud-authoritative: reservation status, rates, tax params.
 *   - Edge-authoritative (temporary): card issuance attempts captured offline.
 *   - On conflict: flag for manual review; never silently drop offline actions.
 *
 * Extension points:
 *   - Add a reconciliation_log table for audit trail.
 *   - Implement idempotent apply logic using offline transaction idempotency keys.
 *   - Schedule with @Cron or trigger on kiosk reconnect WebSocket event.
 *
 * TODO (Phase 2): Implement full reconciliation logic.
 */
@Injectable()
export class ReconciliationWorker {
  private readonly logger = new Logger(ReconciliationWorker.name);

  async reconcile(kioskId: string, offlineLogs: unknown[]): Promise<void> {
    this.logger.log(
      `ReconciliationWorker: processing ${offlineLogs.length} offline logs from kiosk ${kioskId}`,
    );
    // TODO: implement reconciliation logic
  }
}
