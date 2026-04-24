import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JwtAuthGuard – apply to any controller or route handler to require a valid JWT.
 *
 * Usage:
 *   @UseGuards(JwtAuthGuard)
 *   @Get('protected-resource')
 *   getResource() { ... }
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
