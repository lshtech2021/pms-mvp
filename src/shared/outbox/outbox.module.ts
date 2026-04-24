import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OutboxEventEntity } from './outbox-event.entity';
import { OutboxService } from './outbox.service';

/**
 * OutboxModule – exposes OutboxService for use by domain modules.
 *
 * The relay worker (src/workers/outbox-relay.worker.ts) imports this module
 * to access pending events.
 */
@Module({
  imports: [TypeOrmModule.forFeature([OutboxEventEntity])],
  providers: [OutboxService],
  exports: [OutboxService],
})
export class OutboxModule {}
