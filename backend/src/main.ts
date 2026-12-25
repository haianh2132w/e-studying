import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module.js';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const isProd = config.get<string>('NODE_ENV') === 'production';
  // Đứng sau Nginx hoặc reverse proxy: để IP (giới hạn tốc độ, nhật ký, VNPay) là IP thật của người dùng
  if (config.get<string>('TRUST_PROXY') === 'true') {
    app.getHttpAdapter().getInstance().set('trust proxy', 1);
  }

  app.setGlobalPrefix('api');
  //Giao diện Swagger cần script nội tuyến nên tắt CSP khi bật Swagger(chỉ ngoài production)
  app.use(helmet({ contentSecurityPolicy: isProd ? undefined : false }));
  app.use(cookieParser());
  // Thiếu FRONTEND_URL thì báo lỗi ngay khi khởi động thay vì âm thầm dùng cấu hình mặc định
  app.enableCors({ origin: config.getOrThrow<string>('FRONTEND_URL'), credentials: true });
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());

  if (!isProd) {
    const doc = new DocumentBuilder()
      .setTitle('Programmize API')
      .setDescription('Backend nền tảng khóa học trực tuyến. Đăng nhập bằng POST /api/auth/login (token nằm trong cookie).')
      .setVersion('1.0')
      .addCookieAuth('access_token')
      .build();
    SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, doc));
  }

  await app.listen(Number(config.get<string>('PORT') ?? 3000));
}
void bootstrap();