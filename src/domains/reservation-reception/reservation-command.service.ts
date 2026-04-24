import { Injectable, NotImplementedException } from '@nestjs/common';
import {
  IReservationCommandService,
  ReservationDetail,
  CreateReservationCommand,
  UpdateReservationCommand,
  CheckInCommand,
  CheckOutCommand,
} from './reservation.interfaces';

/**
 * ReservationCommandService – stub implementation of IReservationCommandService.
 *
 * TODO (Phase 1):
 *   - Inject IReservationRepository and DataSource (for transactional writes).
 *   - Inject OutboxService and emit events within the same transaction.
 *   - Implement state machine validation before each transition.
 */
@Injectable()
export class ReservationCommandService implements IReservationCommandService {
  async create(command: CreateReservationCommand): Promise<ReservationDetail> {
    // TODO:
    //   1. Check idempotency key via IdempotencyService.
    //   2. Validate room availability.
    //   3. Persist reservation + publish reservation.created outbox event.
    throw new NotImplementedException('ReservationCommandService.create not yet implemented');
  }

  async update(command: UpdateReservationCommand): Promise<ReservationDetail> {
    // TODO: validate date/room changes, update, emit reservation.updated event
    throw new NotImplementedException('ReservationCommandService.update not yet implemented');
  }

  async cancel(id: string, reason: string): Promise<void> {
    // TODO: validate PENDING|CONFIRMED → CANCELLED transition, emit reservation.cancelled event
    throw new NotImplementedException('ReservationCommandService.cancel not yet implemented');
  }

  async checkIn(command: CheckInCommand): Promise<ReservationDetail> {
    // TODO:
    //   1. Validate CONFIRMED → CHECKED_IN transition.
    //   2. Persist state change + emit reservation.checked_in outbox event.
    //   3. Trigger housekeeping "room is now occupied" event.
    throw new NotImplementedException('ReservationCommandService.checkIn not yet implemented');
  }

  async checkOut(command: CheckOutCommand): Promise<ReservationDetail> {
    // TODO:
    //   1. Validate CHECKED_IN → CHECKED_OUT transition.
    //   2. Finalize charges, post to ledger.
    //   3. Emit reservation.checked_out event (triggers housekeeping dirty room).
    throw new NotImplementedException('ReservationCommandService.checkOut not yet implemented');
  }
}
