import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

// Shared modules
import { DatabaseModule } from './shared/db/database.module';
import { AuthModule } from './shared/auth/auth.module';
import { RbacModule } from './shared/rbac/rbac.module';
import { OutboxModule } from './shared/outbox/outbox.module';
import { AuditModule } from './shared/audit/audit.module';
import { CryptoModule } from './shared/crypto/crypto.module';
import { IdempotencyModule } from './shared/idempotency/idempotency.module';

// Domain modules
import { PropertyOpsModule } from './domains/property-ops/property-ops.module';
import { ReservationReceptionModule } from './domains/reservation-reception/reservation-reception.module';
import { ChannelGuestModule } from './domains/channel-guest/channel-guest.module';
import { FinanceTaxModule } from './domains/finance-tax/finance-tax.module';
import { SystemSecurityModule } from './domains/system-security/system-security.module';

// Interface modules
import { HttpInterfaceModule } from './interfaces/http/http-interface.module';
import { WsInterfaceModule } from './interfaces/ws/ws-interface.module';

@Module({
  imports: [
    // Configuration (loads .env)
    ConfigModule.forRoot({ isGlobal: true }),

    // Shared infrastructure
    DatabaseModule,
    AuthModule,
    RbacModule,
    OutboxModule,
    AuditModule,
    CryptoModule,
    IdempotencyModule,

    // Domain modules
    PropertyOpsModule,
    ReservationReceptionModule,
    ChannelGuestModule,
    FinanceTaxModule,
    SystemSecurityModule,

    // Interface modules
    HttpInterfaceModule,
    WsInterfaceModule,
  ],
})
export class AppModule {}
