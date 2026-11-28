import "reflect-metadata";
import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "@/app.module";
import { env } from "@/common/config/env";
import { configureApp } from "@/common/config/setup-app";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  await app.listen(env.PORT);
  const logger = new Logger("Bootstrap");
  logger.log(`Server running on http://localhost:${env.PORT}`);
  logger.log(`Swagger UI: http://localhost:${env.PORT}/swagger-ui.html`);
  logger.log(`OpenAPI JSON: http://localhost:${env.PORT}/v3/api-docs`);
}

bootstrap();
