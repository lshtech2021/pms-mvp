import { Injectable } from '@nestjs/common';
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto';

/**
 * CryptoService – AES-256-GCM field-level encryption for PII fields.
 *
 * Ciphertext format (all parts base64-encoded, joined by ':'): iv:salt:authTag:ciphertext
 *
 * TODO (Phase 1):
 *   - Replace static key derivation with envelope encryption backed by AWS KMS.
 *   - Implement key rotation support (store key version alongside ciphertext).
 */
@Injectable()
export class CryptoService {
  private readonly algorithm = 'aes-256-gcm';

  /**
   * Encrypts a UTF-8 plaintext string.
   * Returns a colon-separated string: iv:salt:authTag:ciphertext (all base64).
   * A unique random salt is generated per encryption call to prevent key reuse.
   */
  encrypt(plaintext: string, secret: string): string {
    const iv = randomBytes(12);
    const salt = randomBytes(16);
    const key = scryptSync(secret, salt, 32);
    const cipher = createCipheriv(this.algorithm, key, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return [
      iv.toString('base64'),
      salt.toString('base64'),
      authTag.toString('base64'),
      encrypted.toString('base64'),
    ].join(':');
  }

  /**
   * Decrypts a value produced by `encrypt`.
   * Extracts the salt from the ciphertext to derive the same key.
   */
  decrypt(ciphertext: string, secret: string): string {
    const [ivB64, saltB64, authTagB64, encryptedB64] = ciphertext.split(':');
    const iv = Buffer.from(ivB64, 'base64');
    const salt = Buffer.from(saltB64, 'base64');
    const authTag = Buffer.from(authTagB64, 'base64');
    const encrypted = Buffer.from(encryptedB64, 'base64');
    const key = scryptSync(secret, salt, 32);
    const decipher = createDecipheriv(this.algorithm, key, iv);
    decipher.setAuthTag(authTag);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
  }
}
