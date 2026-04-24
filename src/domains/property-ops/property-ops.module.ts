import { Module } from '@nestjs/common';

/**
 * PropertyOpsModule – Domain 1: Property & Operations
 *
 * Sub-modules (to be created as the domain grows):
 *   - property/       Property configuration (hotel basics, room types, pricing)
 *   - housekeeping/   Room status board, task dispatch, QR check-in/out
 *   - inventory/      Stock management, supplier cost analysis
 *
 * Extension points:
 *   - Import TypeOrmModule.forFeature([...]) for each domain entity.
 *   - Expose domain service interfaces via providers[].
 */
@Module({
  imports: [],
  providers: [],
  exports: [],
})
export class PropertyOpsModule {}
