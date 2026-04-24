import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

export interface JwtPayload {
  sub: string;
  email: string;
  roles: string[];
  /** For kiosk device tokens */
  deviceId?: string;
  iat?: number;
  exp?: number;
}

/**
 * JwtStrategy – validates Bearer tokens attached to HTTP / WS requests.
 *
 * TODO: inject a UsersService to verify the subject still exists in the DB.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET', 'changeme'),
    });
  }

  async validate(payload: JwtPayload): Promise<JwtPayload> {
    // TODO: optionally cross-check payload.sub against the users table
    return payload;
  }
}
