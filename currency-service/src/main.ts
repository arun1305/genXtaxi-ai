import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));

  // The admin panel calls this service from the browser (Currency admin page,
  // AI Ops health). Explicit CORS_ORIGIN list (comma-separated) when set;
  // otherwise any origin WITHOUT credentials — auth is a bearer header, so
  // no ambient credentials are exposed.
  const origins = String(process.env.CORS_ORIGIN || '')
    .split(',').map((o) => o.trim()).filter((o) => o && o !== '*');
  app.enableCors(origins.length
    ? { origin: origins, credentials: true }
    : { origin: '*', credentials: false });

  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }),
  );

  const config = new DocumentBuilder()
    .setTitle('GenXTaxi currency-service')
    .setDescription('Currencies, FX rates, conversion & base-currency normalization (spec §1).')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));

  const port = process.env.PORT ? Number(process.env.PORT) : 8081;
  await app.listen(port);
}
bootstrap();
