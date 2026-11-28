import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiProperty, ApiTags } from "@nestjs/swagger";

export class HealthResponse {
  @ApiProperty({ enum: ["ok", "degraded"], example: "ok" })
  status: "ok" | "degraded";

  @ApiProperty({ example: "nestjs-boilerplate" })
  service: string;

  @ApiProperty({ example: "2026-11-28T12:00:00.000Z" })
  timestamp: string;
}

@ApiTags("Health")
@Controller("api/v1/health")
export class HealthController {
  @Get()
  @ApiOperation({ operationId: "getHealth", summary: "Check server status" })
  @ApiOkResponse({ type: HealthResponse })
  getHealth(): HealthResponse {
    return {
      status: "ok",
      service: "nestjs-boilerplate",
      timestamp: new Date().toISOString(),
    };
  }
}
