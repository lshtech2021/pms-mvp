import { Injectable, NotFoundException } from '@nestjs/common';
import {
  IReservationQueryService,
  ReservationDetail,
  ReservationSummary,
  ReservationQueryFilters,
  PaginatedResult,
} from './reservation.interfaces';

/**
 * ReservationQueryService – stub implementation of IReservationQueryService.
 *
 * TODO (Phase 1): Inject IReservationRepository and delegate to it.
 * All methods currently throw NotImplemented to signal they are scaffolds.
 */
@Injectable()
export class ReservationQueryService implements IReservationQueryService {
  async findById(id: string): Promise<ReservationDetail | null> {
    // TODO: return this.reservationRepo.findById(id);
    throw new NotFoundException(`ReservationQueryService.findById not yet implemented (id=${id})`);
  }

  async findByConfirmationNumber(confirmationNumber: string): Promise<ReservationDetail | null> {
    // TODO: return this.reservationRepo.findByConfirmationNumber(confirmationNumber);
    throw new NotFoundException(
      `ReservationQueryService.findByConfirmationNumber not yet implemented (cn=${confirmationNumber})`,
    );
  }

  async findAll(filters: ReservationQueryFilters): Promise<PaginatedResult<ReservationSummary>> {
    // TODO: return this.reservationRepo.findAll(filters);
    return { items: [], total: 0, page: filters.page ?? 1, limit: filters.limit ?? 20 };
  }

  async findExpectedArrivals(date: string): Promise<ReservationSummary[]> {
    // TODO: query reservations with check_in_date = date AND status = CONFIRMED
    return [];
  }

  async findExpectedDepartures(date: string): Promise<ReservationSummary[]> {
    // TODO: query reservations with check_out_date = date AND status = CHECKED_IN
    return [];
  }
}
