import { INestApplication, ValidationPipe } from "@nestjs/common";
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from "@nestjs/swagger";
import { env } from "@/common/config/env";
import { GlobalExceptionFilter } from "@/common/filters/global-exception.filter";

export function configureApp(app: INestApplication): OpenAPIObject {
  app.enableCors({
    origin: env.CORS_ALLOWED_ORIGINS.split(",").map((o) => o.trim()),
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new GlobalExceptionFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle("Service Backend API (Node.js / Kotlin Spring Compatible)")
    .setDescription(
      "Shared OpenAPI contract between Backend (NestJS or Spring Boot) and Next.js Frontend.",
    )
    .setVersion("1.0.0")
    .addBearerAuth(
      {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
      "bearerAuth",
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);

  // Expose Swagger UI at /swagger-ui.html and raw OpenAPI JSON at /v3/api-docs
  // (Matches Kotlin Spring Boot springdoc paths 1:1 so Frontend `pnpm api:gen` works identically!)
  SwaggerModule.setup("swagger-ui.html", app, document, {
    jsonDocumentUrl: "v3/api-docs",
  });

  return document;
}
