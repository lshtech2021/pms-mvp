import { Module } from '@nestjs/common';

/**
 * ChannelGuestModule – Domain 3: Channel & Guest Relations
 *
 * Sub-modules (to be created as the domain grows):
 *   - ota/           Channex.io bidirectional rate/availability sync
 *   - agency-fit/    Travel agency contracted rates, commission accrual
 *   - membership/    Loyalty tier management, points lifecycle
 *
 * Extension points:
 *   - Integrate Channex.io API client via a dedicated OTA adapter service.
 *   - Emit membership.points_earned events via the outbox.
 */
@Module({
  imports: [],
  providers: [],
  exports: [],
})
export class ChannelGuestModule {}
