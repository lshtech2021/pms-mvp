import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager, IsNull } from 'typeorm';
import { OutboxEventEntity } from './outbox-event.entity';

export interface PublishOutboxEventDto {
  aggregateType: string;
  aggregateId: string;
  eventType: string;
  payloadJson: Record<string, unknown>;
}

/**
 * OutboxService – writes domain events to the outbox table.
 *
 * IMPORTANT: Always call `publishWithinTransaction` from within an active
 * EntityManager transaction so the outbox row and the domain change are committed
 * atomically (prevents lost events).
 */
@Injectable()
export class OutboxService {
  constructor(
    @InjectRepository(OutboxEventEntity)
    private readonly outboxRepo: Repository<OutboxEventEntity>,
  ) {}

  /**
   * Persists an outbox event using a caller-provided EntityManager.
   * Use this inside a domain service that already holds a transaction.
   */
  async publishWithinTransaction(
    manager: EntityManager,
    dto: PublishOutboxEventDto,
  ): Promise<OutboxEventEntity> {
    const event = manager.create(OutboxEventEntity, {
      aggregateType: dto.aggregateType,
      aggregateId: dto.aggregateId,
      eventType: dto.eventType,
      payloadJson: dto.payloadJson,
      publishedAt: null,
      retryCount: 0,
    });
    return manager.save(event);
  }

  /** Fetches pending (unpublished) events for the relay worker. */
  async getPendingEvents(limit = 100): Promise<OutboxEventEntity[]> {
    return this.outboxRepo.find({
      where: { publishedAt: IsNull() },
      order: { occurredAt: 'ASC' },
      take: limit,
    });
  }

  /** Marks an event as successfully published. */
  async markPublished(id: string): Promise<void> {
    await this.outboxRepo.update(id, { publishedAt: new Date() });
  }

  /** Increments retry counter for a failed publish attempt. */
  async incrementRetry(id: string): Promise<void> {
    await this.outboxRepo.increment({ id }, 'retryCount', 1);
  }
}
