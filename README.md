# NestJS + Drizzle ORM Boilerplate (`nestjs-boilerplate`)

Next.js 하이브리드 웹뷰 프론트엔드(`ske-kr/nextjs-webview-boilerplate`)와 OpenAPI 3.0 계약으로 1:1 호환되며, `ske-kr/spring-kotlin-boilerplate`와 동일한 API/에러/Swagger 규격을 제공하는 **Node.js (NestJS + Drizzle ORM + TypeScript) 멀티레포 백엔드 보일러플레이트**입니다.

---

## ✨ 핵심 기술 스택

- **Framework**: NestJS 12, TypeScript 5.9, Zod (환경변수 검증)
- **Database & ORM**:
  - **Drizzle ORM (`drizzle-orm` + `drizzle-kit`)**: 100% TypeScript 네이티브 스키마(`src/db/schema.ts`), 별도의 `codegen` 없이 즉각적인 타입 추론
  - **Zero-Config Local/Test (`PGlite`)**: `DATABASE_URL`이 비어 있으면 임베디드 인메모리 PostgreSQL(`@electric-sql/pglite`)로 즉시 기동 (Docker 없이도 로컬 실행 및 E2E 테스트 가능)
  - **Production / Docker (`pg`)**: `DATABASE_URL` 설정 시 `docker-compose.yml`의 PostgreSQL 17 풀과 자동 연결
- **Security & Auth**:
  - `@nestjs/jwt` 기반 Stateless Bearer JWT 인증 가드(`JwtAuthGuard`) 및 `@CurrentUser()` 커스텀 데코레이터
  - 프론트엔드(`http://localhost:3000`) CORS 기본 허용
- **OpenAPI / Swagger (`@nestjs/swagger`)**:
  - Kotlin Spring Boot 버전과 완전히 동일한 경로로 Swagger UI (`/swagger-ui.html`) 및 OpenAPI JSON (`/v3/api-docs`) 노출
  - 프론트엔드에서 `openapi-typescript` (`pnpm api:gen`)로 백엔드 언어에 관계없이 즉시 타입 동기화 가능
- **Code Quality & Testing**:
  - **Biome** (초고속 린터 & 포매터) + Husky + `lint-staged`
  - **Vitest + SWC + Supertest** 기반 초고속 E2E 통합 테스트 (`test/app.e2e.spec.ts`)

---

## 📂 디렉토리 구조

```text
├── src/
│   ├── common/
│   │   ├── config/
│   │   │   ├── env.ts                      # Zod 기반 런타임 환경변수 검증
│   │   │   └── setup-app.ts                # CORS, ValidationPipe, ExceptionFilter, Swagger 설정
│   │   ├── filters/
│   │   │   └── global-exception.filter.ts  # 표준 에러 응답 (ApiErrorResponse)
│   │   └── security/
│   │       └── jwt-auth.guard.ts           # Stateless JWT Guard & @CurrentUser() 데코레이터
│   ├── db/
│   │   ├── database.module.ts              # PostgreSQL (pg) / In-Memory PGlite 하이브리드 프로바이더
│   │   └── schema.ts                       # Drizzle ORM 테이블 및 Enum 정의
│   ├── modules/
│   │   ├── health/
│   │   │   └── health.controller.ts        # GET /api/v1/health
│   │   └── users/
│   │       └── users.controller.ts         # POST /api/v1/auth/demo-token, GET /api/v1/users/me
│   ├── app.module.ts
│   └── main.ts
├── test/
│   └── app.e2e.spec.ts                     # Vitest + Supertest + PGlite E2E 통합 테스트
├── docker-compose.yml                      # 로컬 PostgreSQL 17 컨테이너
├── drizzle.config.ts                       # Drizzle Kit 마이그레이션 설정
└── biome.json
```

---

## 🚀 시작하기

```bash
# 의존성 설치
pnpm install

# 1. 로컬 개발 서버 실행 (기본 PGlite 인메모리 PostgreSQL 자동 사용)
pnpm dev

# 2. Docker PostgreSQL 17과 연결하여 실행할 때
docker compose up -d
# .env에 DATABASE_URL=postgresql://postgres:password@localhost:5432/boilerplate 설정 후
pnpm db:push
pnpm dev

# 3. 코드 포매팅/린트, 빌드 및 E2E 테스트
pnpm lint:fix
pnpm build
pnpm test
```

---

## 🔗 Next.js 프론트엔드와 OpenAPI 타입 동기화

서버 실행 중(`http://localhost:8080`) 프론트엔드(`nextjs-webview-boilerplate`) 레포지토리에서 아래 명령으로 백엔드 스키마를 즉시 가져와 TypeScript 타입을 갱신할 수 있습니다:

```bash
npx openapi-typescript http://localhost:8080/v3/api-docs -o ./src/lib/api/schema.d.ts
```
