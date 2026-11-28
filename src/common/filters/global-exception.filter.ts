import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { Response } from "express";

export interface ApiErrorResponse {
  code: string;
  message: string;
  details?: Record<string, string> | string[] | null;
  timestamp: string;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const resBody = exception.getResponse();

      let code = HttpStatus[status] ?? "HTTP_ERROR";
      let message = exception.message;
      let details: Record<string, string> | string[] | null = null;

      if (typeof resBody === "object" && resBody !== null) {
        const obj = resBody as Record<string, unknown>;
        if (typeof obj.code === "string") {
          code = obj.code;
        }
        if (Array.isArray(obj.message)) {
          code = "VALIDATION_ERROR";
          message = "요청 입력값이 올바르지 않습니다.";
          details = obj.message.map(String);
        } else if (typeof obj.message === "string") {
          message = obj.message;
        }
      }

      const payload: ApiErrorResponse = {
        code,
        message,
        ...(details ? { details } : {}),
        timestamp: new Date().toISOString(),
      };

      response.status(status).json(payload);
      return;
    }

    const errorMessage =
      exception instanceof Error ? exception.message : "서버 내부 오류가 발생했습니다.";

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      code: "INTERNAL_SERVER_ERROR",
      message: errorMessage,
      timestamp: new Date().toISOString(),
    } satisfies ApiErrorResponse);
  }
}
