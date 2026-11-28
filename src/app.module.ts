import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { env } from "@/common/config/env";
import { DatabaseModule } from "@/db/database.module";
import { HealthController } from "@/modules/health/health.controller";
import { UsersController } from "@/modules/users/users.controller";

@Module({
  imports: [
    DatabaseModule,
    JwtModule.register({
      global: true,
      secret: env.JWT_SECRET,
      signOptions: { expiresIn: env.JWT_ACCESS_VALIDITY_SECONDS },
    }),
  ],
  controllers: [HealthController, UsersController],
})
export class AppModule {}
