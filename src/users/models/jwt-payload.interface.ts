import { Role } from './role.enum';

export interface JwtPayload {
  sub: string;
  name: string;
  roles?: Role[];
  iat?: number;
  exp?: number;
}
