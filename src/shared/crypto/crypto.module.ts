import { Module } from '@nestjs/common';
import { CryptoService } from './crypto.service';

/**
 * CryptoModule – provides field-level PII encryption services.
 *
 * Extension points:
 *   - Integrate AWS KMS for envelope encryption (replace static secret).
 *   - Add a tokenization service for searchable PII fields.
 */
@Module({
  providers: [CryptoService],
  exports: [CryptoService],
})
export class CryptoModule {}
