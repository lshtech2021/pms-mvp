import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller';

/**
 * HttpInterfaceModule – groups all HTTP controllers.
 *
 * Extension points:
 *   - Add domain-specific controller imports as domains are built out.
 *   - Add versioning via NestJS URI versioning.
 */
@Module({
  controllers: [HealthController],
})
export class HttpInterfaceModule {}
