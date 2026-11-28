import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  NotFoundException,
  Post,
  UseGuards,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiProperty, ApiTags } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsString } from "class-validator";
import { eq } from "drizzle-orm";
import { env } from "@/common/config/env";
import { AuthenticatedUser, CurrentUser, JwtAuthGuard } from "@/common/security/jwt-auth.guard";
import { DRIZZLE_DB, DrizzleDatabase } from "@/db/database.module";
import { users } from "@/db/schema";

export class UserProfile {
  @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
  id: string;

  @ApiProperty({ example: "demo@example.com" })
  email: string;

  @ApiProperty({ example: "DemoUser" })
  nickname: string;

  @ApiProperty({ enum: ["USER", "ADMIN"], example: "USER" })
  role: "USER" | "ADMIN";
}

export class DemoTokenRequest {
  @ApiProperty({ example: "demo@example.com" })
  @IsEmail({}, { message: "올바른 이메일 형식이어야 합니다." })
  @IsNotEmpty({ message: "이메일은 필수입니다." })
  email: string = "demo@example.com";

  @ApiProperty({ example: "DemoUser" })
  @IsString()
  @IsNotEmpty({ message: "닉네임은 필수입니다." })
  nickname: string = "DemoUser";
}

export class TokenResponse {
  @ApiProperty()
  accessToken: string;

  @ApiProperty({ type: UserProfile })
  user: UserProfile;
}

@ApiTags("Auth & Users")
@Controller("api/v1")
export class UsersController {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: DrizzleDatabase,
    private readonly jwtService: JwtService,
  ) {}

  @Post("auth/demo-token")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    operationId: "issueDemoToken",
    summary:
      "Create or find a demo user and issue a JWT token (for WebView & Frontend local testing)",
  })
  @ApiOkResponse({ type: TokenResponse })
  async issueDemoToken(@Body() dto: DemoTokenRequest): Promise<TokenResponse> {
    const existing = await this.db.select().from(users).where(eq(users.email, dto.email)).limit(1);

    let user = existing[0];

    if (!user) {
      const inserted = await this.db
        .insert(users)
        .values({
          email: dto.email,
          nickname: dto.nickname,
          role: "USER",
        })
        .returning();
      user = inserted[0];
    }

    const accessToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
      },
      {
        secret: env.JWT_SECRET,
        expiresIn: env.JWT_ACCESS_VALIDITY_SECONDS,
      },
    );

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        role: user.role,
      },
    };
  }

  @Get("users/me")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("bearerAuth")
  @ApiOperation({
    operationId: "getCurrentUser",
    summary: "Get authenticated user profile",
  })
  @ApiOkResponse({ type: UserProfile })
  async getCurrentUser(@CurrentUser() principal: AuthenticatedUser): Promise<UserProfile> {
    const rows = await this.db.select().from(users).where(eq(users.id, principal.id)).limit(1);

    const user = rows[0];
    if (!user) {
      throw new NotFoundException({
        code: "USER_NOT_FOUND",
        message: "사용자를 찾을 수 없습니다.",
      });
    }

    return {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      role: user.role,
    };
  }
}
