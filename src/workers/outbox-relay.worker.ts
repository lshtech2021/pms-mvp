import { Injectable, Logger } from '@nestjs/common';
// import { Cron, CronExpression } from '@nestjs/schedule'; // TODO: install @nestjs/schedule and enable
import { OutboxService } from '../shared/outbox/outbox.service';

/**
 * OutboxRelayWorker – polls the outbox_events table and publishes pending events.
 *
 * Pattern:
 *   1. Fetch up to N rows where published_at IS NULL, ordered by occurred_at ASC.
 *   2. For each row, publish to the configured message broker / EventEmitter.
 *   3. On success: mark the row as published (set published_at = now()).
 *   4. On failure: increment retry_count; implement exponential back-off.
 *
 * Extension points:
 *   - Replace in-process EventEmitter with Redis Streams or AWS SQS/SNS.
 *   - Add max retry cap + dead-letter table for poisoned events.
 *   - Integrate with @nestjs/schedule for scheduled polling.
 *
 * TODO (Phase 1): Inject an EventEmitter / message broker client.
 * TODO (Phase 1): Install @nestjs/schedule and add ScheduleModule to AppModule.
 */
@Injectable()
export class OutboxRelayWorker {
  private readonly logger = new Logger(OutboxRelayWorker.name);
  private readonly BATCH_SIZE = 100;

  constructor(private readonly outboxService: OutboxService) {}

  /**
   * Runs every 5 seconds to relay pending outbox events.
   *
   * NOTE: Uncomment @Cron once @nestjs/schedule is installed and
   * ScheduleModule.forRoot() is added to AppModule.
   */
  // @Cron(CronExpression.EVERY_5_SECONDS)
  async relay(): Promise<void> {
    const pending = await this.outboxService.getPendingEvents(this.BATCH_SIZE);

    if (pending.length === 0) return;

    this.logger.log(`Relaying ${pending.length} pending outbox events`);

    for (const event of pending) {
      try {
        // TODO: publish event to message broker
        // await this.messageBroker.publish(event.eventType, event.payloadJson);

        await this.outboxService.markPublished(event.id);
        this.logger.log(`Published: ${event.eventType} (id=${event.id})`);
      } catch (err) {
        await this.outboxService.incrementRetry(event.id);
        this.logger.error(
          `Failed to publish event ${event.id} (attempt ${event.retryCount + 1}): ${err}`,
        );
      }
    }
  }
}
