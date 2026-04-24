import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

/**
 * OutboxEventEntity – represents a pending domain event in the transactional outbox.
 *
 * Write pattern: insert this row in the same DB transaction as the domain change.
 * The OutboxRelayWorker polls rows where published_at IS NULL and dispatches them.
 */
@Entity('outbox_events')
export class OutboxEventEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Domain aggregate type, e.g. "Reservation", "Invoice" */
  @Column({ name: 'aggregate_type', length: 100 })
  aggregateType: string;

  /** Identifier of the specific aggregate instance */
  @Column({ name: 'aggregate_id', length: 100 })
  aggregateId: string;

  /** Fully-qualified event name, e.g. "reservation.checked_in" */
  @Column({ name: 'event_type', length: 150 })
  eventType: string;

  /** Serialized event payload */
  @Column({ name: 'payload_json', type: 'jsonb' })
  payloadJson: Record<string, unknown>;

  @CreateDateColumn({ name: 'occurred_at', type: 'timestamptz' })
  occurredAt: Date;

  /** NULL = event not yet published */
  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt: Date | null;

  @Column({ name: 'retry_count', type: 'int', default: 0 })
  retryCount: number;
}
