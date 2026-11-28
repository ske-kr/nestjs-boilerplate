import "reflect-metadata";
import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AppModule } from "@/app.module";
import { configureApp } from "@/common/config/setup-app";

describe("NestJS + Drizzle Boilerplate (E2E)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /api/v1/health should return ok", async () => {
    const res = await request(app.getHttpServer()).get("/api/v1/health").expect(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.service).toBe("nestjs-boilerplate");
  });

  it("GET /v3/api-docs should expose OpenAPI 3.0 contract", async () => {
    const res = await request(app.getHttpServer()).get("/v3/api-docs").expect(200);
    expect(res.body.openapi).toBeDefined();
    expect(res.body.paths["/api/v1/health"]).toBeDefined();
    expect(res.body.paths["/api/v1/users/me"]).toBeDefined();
  });

  it("POST /api/v1/auth/demo-token & GET /api/v1/users/me should work with Drizzle + PGlite & JWT", async () => {
    const authRes = await request(app.getHttpServer())
      .post("/api/v1/auth/demo-token")
      .send({
        email: "drizzle@example.com",
        nickname: "DrizzleTester",
      })
      .expect(200);

    expect(authRes.body.accessToken).toBeTruthy();
    expect(authRes.body.user.email).toBe("drizzle@example.com");

    const token = authRes.body.accessToken as string;

    const meRes = await request(app.getHttpServer())
      .get("/api/v1/users/me")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    expect(meRes.body.email).toBe("drizzle@example.com");
    expect(meRes.body.nickname).toBe("DrizzleTester");
    expect(meRes.body.role).toBe("USER");
  });
});
