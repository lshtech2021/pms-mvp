/**
 * Kiosk Command Envelope – WebSocket contract between cloud and edge kiosk terminals.
 *
 * All commands sent to or received from a kiosk MUST conform to this envelope.
 * The HAL agent on the kiosk validates the signature before executing any hardware action.
 */
export interface KioskCommandEnvelope<T = unknown> {
  /**
   * Globally unique command identifier (UUID v4).
   * Used by the HAL agent for deduplication within the dedupe window.
   */
  commandId: string;

  /**
   * ISO 8601 timestamp when the command was issued by the cloud.
   */
  issuedAt: string;

  /**
   * ISO 8601 timestamp after which the command must not be executed.
   * Prevents replay of stale commands during network recovery.
   */
  expiresAt: string;

  /**
   * Cryptographic nonce (base64-encoded random bytes) for replay attack prevention.
   * The HAL agent rejects any envelope whose nonce it has already processed.
   */
  nonce: string;

  /**
   * HMAC-SHA256 signature of the canonical payload (commandId + issuedAt + expiresAt + nonce + JSON.stringify(payload)).
   * Signed with the kiosk device's shared secret derived from its device credential.
   */
  signature: string;

  /**
   * Number of times the cloud has retried delivering this command.
   * The HAL agent logs this for diagnostic purposes.
   */
  retryCount: number;

  /** Discriminated command type, e.g. "READ_PASSPORT", "ISSUE_RFID_CARD" */
  command: KioskCommandType;

  /** Command-specific payload */
  payload: T;
}

/**
 * All recognized kiosk command types.
 * Extend this union as new hardware capabilities are added.
 */
export type KioskCommandType =
  | 'READ_PASSPORT'
  | 'ISSUE_RFID_CARD'
  | 'REVOKE_RFID_CARD'
  | 'PRINT_INVOICE'
  | 'PRINT_RECEIPT'
  | 'CAPTURE_SIGNATURE'
  | 'HEARTBEAT'
  | 'SYNC_RESERVATIONS'
  | 'RELOAD_CONFIG';

/**
 * Kiosk ACK – returned by the HAL agent upon receiving a command envelope.
 */
export interface KioskCommandAck {
  commandId: string;
  deviceId: string;
  status: 'RECEIVED' | 'EXECUTED' | 'REJECTED' | 'EXPIRED' | 'DUPLICATE';
  errorCode?: string;
  errorMessage?: string;
  executedAt?: string;
}
