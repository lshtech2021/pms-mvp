import { Module } from '@nestjs/common';
import { KioskCommandGateway } from './kiosk-command.gateway';

/**
 * WsInterfaceModule – groups all WebSocket gateways.
 *
 * Extension points:
 *   - Add additional gateways (e.g., StaffNotificationGateway).
 *   - Configure Socket.IO adapters (Redis adapter for horizontal scaling).
 */
@Module({
  providers: [KioskCommandGateway],
})
export class WsInterfaceModule {}
