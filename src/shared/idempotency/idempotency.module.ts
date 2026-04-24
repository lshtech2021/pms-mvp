import { Module } from '@nestjs/common';
import { IdempotencyService } from './idempotency.service';

/**
 * IdempotencyModule – guards external integration endpoints against duplicate calls.
 *
 * Extension points:
 *   - Replace in-memory store with Redis for distributed idempotency.
 *   - Cache full response bodies to return on duplicate requests.
 */
@Module({
  providers: [IdempotencyService],
  exports: [IdempotencyService],
})
export class IdempotencyModule {}
