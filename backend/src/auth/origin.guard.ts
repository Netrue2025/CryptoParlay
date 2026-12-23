import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { getAllowedFrontendOrigins } from '../config/frontend-origins.js';

@Injectable()
export class OriginGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    const origin = request.headers.origin;
    const allowed = getAllowedFrontendOrigins(this.config.getOrThrow<string>('FRONTEND_URL'));
    if (!origin || !allowed.includes(origin.replace(/\/$/, ''))) throw new ForbiddenException('Request origin is not allowed.');
    return true;
  }
}
