import { Module } from '@nestjs/common';

/**
 * FinanceTaxModule – Domain 4: Finance & Tax
 *
 * Sub-modules (to be created as the domain grows):
 *   - ledger/         Double-entry bookkeeping, city ledger
 *   - payments/       Stripe gateway integration, EPS, Apple Pay
 *   - invoicing-rksv/ Austrian RKSV-compliant invoice generation (A-Trust)
 *   - night-audit/    Automated Night Audit runner
 *
 * Extension points:
 *   - Publish finance.payment_received and finance.invoice_issued events via outbox.
 *   - Implement A-Trust API adapter for RKSV QR code generation.
 */
@Module({
  imports: [],
  providers: [],
  exports: [],
})
export class FinanceTaxModule {}
