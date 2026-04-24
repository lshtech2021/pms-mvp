import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';

/**
 * RequirePermissions decorator – declares required permissions on a route/handler.
 *
 * Usage:
 *   @RequirePermissions('reservation.checkin')
 *   @UseGuards(JwtAuthGuard, RbacGuard)
 *   checkin() { ... }
 */
export const RequirePermissions = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
