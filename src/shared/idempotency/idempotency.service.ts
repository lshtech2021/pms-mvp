import { Injectable, ConflictException } from '@nestjs/common';

/**
 * IdempotencyService – prevents duplicate processing of repeated requests.
 *
 * TODO (Phase 1):
 *   - Persist idempotency keys to Redis with a TTL (e.g. 24h).
 *   - Return the cached response for duplicate requests instead of throwing.
 */
@Injectable()
export class IdempotencyService {
  /** In-memory store for scaffold; replace with Redis in production. */
  private readonly seen = new Map<string, Date>();

  /** Maximum in-memory entries before oldest keys are evicted. */
  private readonly MAX_SIZE = 10_000;

  /**
   * Checks and registers an idempotency key.
   * Throws ConflictException if the key was already processed.
   */
  check(key: string): void {
    if (this.seen.has(key)) {
      throw new ConflictException(`Duplicate request detected (idempotency-key: ${key})`);
    }
    // Evict oldest entry when the map reaches its size cap
    if (this.seen.size >= this.MAX_SIZE) {
      const oldest = this.seen.keys().next().value;
      if (oldest !== undefined) {
        this.seen.delete(oldest);
      }
    }
    this.seen.set(key, new Date());
  }

  /** Removes a key (e.g. on rollback to allow retry). */
  release(key: string): void {
    this.seen.delete(key);
  }
}
