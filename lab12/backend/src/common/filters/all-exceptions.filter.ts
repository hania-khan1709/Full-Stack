import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { RequestWithMeta } from '../middleware/request-logger.middleware';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<RequestWithMeta>();
    const res = ctx.getResponse<Response>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
      } else if (body && typeof body === 'object' && 'message' in body) {
        message = (body as { message: string | string[] }).message;
      }
    } else if (exception instanceof Error) {
      this.logger.error(
        `[${req.requestId ?? '-'}] Unhandled error: ${exception.message}`,
        exception.stack,
      );
    }

    const errorText = Array.isArray(message) ? message.join(', ') : message;

    res.status(statusCode).json({
      statusCode,
      error: errorText,
      message,
      path: req.originalUrl,
      requestId: req.requestId ?? null,
      timestamp: new Date().toISOString(),
    });
  }
}
