import { Module } from '@nestjs/common';
import { ReservationQueryService } from './reservation-query.service';
import { ReservationCommandService } from './reservation-command.service';

/**
 * ReservationReceptionModule – Domain 2: Reservation & Reception
 *
 * Sub-modules (to be created as the domain grows):
 *   - reservation/   Core booking engine, lifecycle management
 *   - checkin/       Check-in processing (kiosk + front desk)
 *   - checkout/      Check-out processing, invoice finalization
 *   - group/         Group booking batch operations
 *
 * Extension points:
 *   - Import OutboxModule and publish domain events from command service.
 *   - Import TypeOrmModule.forFeature([ReservationEntity]).
 */
@Module({
  imports: [],
  providers: [ReservationQueryService, ReservationCommandService],
  exports: [ReservationQueryService, ReservationCommandService],
})
export class ReservationReceptionModule {}
