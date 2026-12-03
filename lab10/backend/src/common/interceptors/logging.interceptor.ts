import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { Response } from 'express';
import { RequestWithMeta } from '../middleware/request-logger.middleware';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Pipeline');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const httpCtx = context.switchToHttp();
    const req = httpCtx.getRequest<RequestWithMeta>();
    const res = httpCtx.getResponse<Response>();
    const handler = `${context.getClass().name}.${context.getHandler().name}`;
    const start = Date.now();

    return next.handle().pipe(
      tap(() => {
        const ms = Date.now() - start;
        res.setHeader('X-Response-Time', `${ms}ms`);
        this.logger.debug(
          `[${req.requestId ?? '-'}] Handled by ${handler} in ${ms}ms`,
        );
      }),
    );
  }
}
