import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as helmetModule from 'helmet';
import { AppModule } from './app.module.js';

type HelmetMiddlewareFactory = () => unknown;

function resolveHelmetFactory(mod: unknown): HelmetMiddlewareFactory {
  if (typeof mod === 'function') {
    return mod as HelmetMiddlewareFactory;
  }
  const nested = (mod as { default?: unknown } | null)?.default;
  if (typeof nested === 'function') {
    return nested as HelmetMiddlewareFactory;
  }
  const doubleNested = (nested as { default?: unknown } | null)?.default;
  if (typeof doubleNested === 'function') {
    return doubleNested as HelmetMiddlewareFactory;
  }
  throw new Error('Helmet middleware tidak dapat diinisialisasi.');
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const createHelmet = resolveHelmetFactory(helmetModule);
  app.use(createHelmet());

  const rawOrigins = process.env.FRONTEND_URL?.trim() || 'http://localhost:5173';
  const allowedOrigins = rawOrigins
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = Number(process.env.PORT) || 3000;
  await app.listen(port, '0.0.0.0');
}
bootstrap();
