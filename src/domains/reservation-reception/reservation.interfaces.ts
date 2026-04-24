/**
 * Reservation domain interfaces
 *
 * These TypeScript interfaces define the contract for the Reservation bounded context.
 * Concrete implementations live in the service/repository files within this module.
 */

// ── Value objects / DTOs ───────────────────────────────────────────────────────

export type ReservationStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'CHECKED_OUT'
  | 'CANCELLED'
  | 'NO_SHOW';

export interface ReservationSummary {
  id: string;
  confirmationNumber: string;
  guestName: string;
  roomNumber: string;
  checkInDate: string;   // ISO 8601 date
  checkOutDate: string;  // ISO 8601 date
  status: ReservationStatus;
  totalAmount: number;
  currency: string;
}

export interface ReservationDetail extends ReservationSummary {
  guestEmail: string;    // PII – encrypted at rest
  guestPassport?: string; // PII – encrypted at rest
  roomTypeId: string;
  rateCode: string;
  depositPaid: number;
  notes?: string;
  channelSource?: string;
  idempotencyKey?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Query interface ───────────────────────────────────────────────────────────

export interface ReservationQueryFilters {
  status?: ReservationStatus;
  checkInDateFrom?: string;
  checkInDateTo?: string;
  guestName?: string;
  confirmationNumber?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

/**
 * IReservationQueryService – read-only view of the reservation domain.
 *
 * Implementations must not modify state; use IReservationCommandService for writes.
 */
export interface IReservationQueryService {
  findById(id: string): Promise<ReservationDetail | null>;
  findByConfirmationNumber(confirmationNumber: string): Promise<ReservationDetail | null>;
  findAll(filters: ReservationQueryFilters): Promise<PaginatedResult<ReservationSummary>>;
  /** Returns reservations expected to check in today. */
  findExpectedArrivals(date: string): Promise<ReservationSummary[]>;
  /** Returns reservations expected to check out today. */
  findExpectedDepartures(date: string): Promise<ReservationSummary[]>;
}

// ── Command interface ─────────────────────────────────────────────────────────

export interface CreateReservationCommand {
  guestName: string;
  guestEmail: string;
  guestPassport?: string;
  roomTypeId: string;
  checkInDate: string;
  checkOutDate: string;
  rateCode: string;
  depositAmount: number;
  channelSource?: string;
  /** Caller-supplied idempotency key to prevent duplicate bookings. */
  idempotencyKey: string;
}

export interface UpdateReservationCommand {
  id: string;
  checkInDate?: string;
  checkOutDate?: string;
  roomNumber?: string;
  notes?: string;
}

export interface CheckInCommand {
  reservationId: string;
  /** Actor performing the check-in (staff userId or kiosk deviceId) */
  actorId: string;
}

export interface CheckOutCommand {
  reservationId: string;
  actorId: string;
}

/**
 * IReservationCommandService – write operations for the reservation domain.
 *
 * Every mutating method must:
 *   1. Validate state-machine transitions.
 *   2. Persist domain change + outbox event atomically.
 *   3. Return the updated aggregate snapshot.
 */
export interface IReservationCommandService {
  create(command: CreateReservationCommand): Promise<ReservationDetail>;
  update(command: UpdateReservationCommand): Promise<ReservationDetail>;
  cancel(id: string, reason: string): Promise<void>;
  checkIn(command: CheckInCommand): Promise<ReservationDetail>;
  checkOut(command: CheckOutCommand): Promise<ReservationDetail>;
}

// ── Repository interface ──────────────────────────────────────────────────────

/**
 * IReservationRepository – persistence abstraction for the Reservation aggregate.
 *
 * Domain services depend on this interface, never on TypeORM directly.
 * The concrete TypeORM implementation lives in reservation.repository.ts.
 */
export interface IReservationRepository {
  findById(id: string): Promise<ReservationDetail | null>;
  findByConfirmationNumber(confirmationNumber: string): Promise<ReservationDetail | null>;
  findAll(filters: ReservationQueryFilters): Promise<PaginatedResult<ReservationSummary>>;
  save(reservation: Partial<ReservationDetail>): Promise<ReservationDetail>;
  update(id: string, patch: Partial<ReservationDetail>): Promise<ReservationDetail>;
  softDelete(id: string): Promise<void>;
}
