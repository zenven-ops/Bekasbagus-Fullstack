import {
  CanActivate,
  CustomDecorator,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

export interface ThrottleRule {
  limit: number;
  ttl: number;
}

export interface ThrottleConfig {
  default?: ThrottleRule;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

interface HttpRequestLike {
  ip?: string;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

interface HttpResponseLike {
  setHeader?: (name: string, value: string | number) => void;
}

const THROTTLE_METADATA_KEY = 'bekasbagus:throttle';
const DEFAULT_LIMIT = 20;
const DEFAULT_TTL = 60000;

export const Throttle = (config: ThrottleConfig): CustomDecorator<string> =>
  SetMetadata(THROTTLE_METADATA_KEY, config);

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly store = new Map<string, RateLimitEntry>();

  constructor(@Inject(Reflector) private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    if (context.getType() !== 'http') {
      return true;
    }

    const config = this.reflector.getAllAndOverride<ThrottleConfig>(
      THROTTLE_METADATA_KEY,
      [context.getHandler(), context.getClass()],
    );

    const limit = config?.default?.limit ?? DEFAULT_LIMIT;
    const ttl = config?.default?.ttl ?? DEFAULT_TTL;

    const http = context.switchToHttp();
    const req = http.getRequest<HttpRequestLike>();
    const res = http.getResponse<HttpResponseLike>();

    const ip = this.resolveClientIp(req);
    const key = `${ip}:${context.getClass().name}:${context.getHandler().name}`;
    const now = Date.now();

    if (this.store.size > 1000) {
      for (const [entryKey, entryValue] of this.store.entries()) {
        if (entryValue.resetAt <= now) {
          this.store.delete(entryKey);
        }
      }
    }

    const current = this.store.get(key);
    let entry: RateLimitEntry;

    if (!current || current.resetAt <= now) {
      entry = { count: 1, resetAt: now + ttl };
      this.store.set(key, entry);
    } else {
      current.count += 1;
      entry = current;
    }

    const remaining = Math.max(0, limit - entry.count);
    const resetSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));

    res?.setHeader?.('X-RateLimit-Limit', limit);
    res?.setHeader?.('X-RateLimit-Remaining', remaining);
    res?.setHeader?.('X-RateLimit-Reset', resetSeconds);

    if (entry.count > limit) {
      throw new HttpException(
        'Terlalu banyak permintaan. Silakan coba lagi nanti.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }

  private resolveClientIp(req: HttpRequestLike | undefined): string {
    const forwarded = req?.headers?.['x-forwarded-for'];
    if (Array.isArray(forwarded) && forwarded[0]) {
      return forwarded[0].split(',')[0].trim();
    }
    if (typeof forwarded === 'string' && forwarded.trim()) {
      return forwarded.split(',')[0].trim();
    }
    return req?.ip || req?.socket?.remoteAddress || 'unknown';
  }
}

