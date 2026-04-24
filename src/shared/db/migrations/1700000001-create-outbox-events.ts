import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

/**
 * Migration: CreateOutboxEvents
 *
 * Creates the transactional outbox table used to reliably publish domain events
 * to downstream consumers without two-phase commit.
 *
 * The outbox relay worker (src/workers/outbox-relay.worker.ts) polls this table
 * and publishes unpublished rows to the message broker.
 */
export class CreateOutboxEvents1700000001 implements MigrationInterface {
  name = 'CreateOutboxEvents1700000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'outbox_events',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'gen_random_uuid()',
            comment: 'Globally unique event identifier',
          },
          {
            name: 'aggregate_type',
            type: 'varchar',
            length: '100',
            comment: 'Domain aggregate type, e.g. Reservation, Invoice',
          },
          {
            name: 'aggregate_id',
            type: 'varchar',
            length: '100',
            comment: 'Identifier of the aggregate instance',
          },
          {
            name: 'event_type',
            type: 'varchar',
            length: '150',
            comment: 'Fully-qualified event name, e.g. reservation.checked_in',
          },
          {
            name: 'payload_json',
            type: 'jsonb',
            comment: 'Event payload serialized as JSON',
          },
          {
            name: 'occurred_at',
            type: 'timestamptz',
            default: 'now()',
            comment: 'Timestamp when the domain event occurred',
          },
          {
            name: 'published_at',
            type: 'timestamptz',
            isNullable: true,
            comment: 'Timestamp when the event was successfully published; NULL = pending',
          },
          {
            name: 'retry_count',
            type: 'int',
            default: 0,
            comment: 'Number of publish attempts so far',
          },
        ],
      }),
      true, // ifNotExists
    );

    await queryRunner.createIndex(
      'outbox_events',
      new TableIndex({
        name: 'IDX_outbox_events_published_at',
        columnNames: ['published_at'],
      }),
    );

    await queryRunner.createIndex(
      'outbox_events',
      new TableIndex({
        name: 'IDX_outbox_events_aggregate',
        columnNames: ['aggregate_type', 'aggregate_id'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('outbox_events', true);
  }
}
