import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { KioskCommandEnvelope, KioskCommandAck } from './kiosk-command.envelope';

/**
 * KioskCommandGateway – WebSocket boundary between the cloud PMS and edge kiosk terminals.
 *
 * Protocol:
 *   1. Kiosk connects and authenticates via a scoped device JWT (kiosk_device role).
 *   2. Cloud emits `kiosk:command` events carrying a KioskCommandEnvelope.
 *   3. Kiosk executes the hardware action and emits `kiosk:ack` with a KioskCommandAck.
 *
 * Extension points:
 *   - Add JWT authentication middleware in handleConnection().
 *   - Use Redis adapter (socket.io-redis) to support multiple cloud instances.
 *   - Implement deduplication of commands by commandId + nonce.
 *   - Implement signature verification before dispatching to hardware.
 *
 * TODO (Phase 2): Replace in-memory device registry with Redis for HA deployments.
 */
@WebSocketGateway({
  namespace: '/kiosk',
  cors: {
    origin: process.env.KIOSK_ALLOWED_ORIGINS?.split(',') ?? '*',
  },
})
export class KioskCommandGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  private readonly server: Server;

  private readonly logger = new Logger(KioskCommandGateway.name);

  /** In-memory device registry: deviceId → socketId */
  private readonly connectedDevices = new Map<string, string>();

  handleConnection(client: Socket): void {
    const deviceId = client.handshake.auth?.deviceId as string | undefined;
    if (!deviceId) {
      this.logger.warn(`Kiosk connected without deviceId, disconnecting ${client.id}`);
      client.disconnect(true);
      return;
    }
    this.connectedDevices.set(deviceId, client.id);
    this.logger.log(`Kiosk connected: deviceId=${deviceId} socketId=${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    for (const [deviceId, socketId] of this.connectedDevices.entries()) {
      if (socketId === client.id) {
        this.connectedDevices.delete(deviceId);
        this.logger.log(`Kiosk disconnected: deviceId=${deviceId}`);
        break;
      }
    }
  }

  /**
   * Receives an ACK from the kiosk terminal after command execution.
   *
   * TODO: store the ack in the outbox or a dedicated command_log table
   * for audit and retry orchestration.
   */
  @SubscribeMessage('kiosk:ack')
  handleAck(
    @MessageBody() ack: KioskCommandAck,
    @ConnectedSocket() client: Socket,
  ): void {
    this.logger.log(
      `ACK received from ${client.id}: commandId=${ack.commandId} status=${ack.status}`,
    );
    // TODO: update command state in DB, cancel retry timer if EXECUTED
  }

  /**
   * Sends a command envelope to a specific kiosk device.
   *
   * @returns true if the device is connected and the event was emitted.
   */
  sendCommand(deviceId: string, envelope: KioskCommandEnvelope): boolean {
    const socketId = this.connectedDevices.get(deviceId);
    if (!socketId) {
      this.logger.warn(`Cannot send command: kiosk ${deviceId} is not connected`);
      return false;
    }
    this.server.to(socketId).emit('kiosk:command', envelope);
    this.logger.log(
      `Command sent to kiosk ${deviceId}: commandId=${envelope.commandId} type=${envelope.command}`,
    );
    return true;
  }

  /** Returns the list of currently connected device IDs. */
  getConnectedDevices(): string[] {
    return [...this.connectedDevices.keys()];
  }
}
