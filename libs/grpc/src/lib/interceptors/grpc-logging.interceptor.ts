import { randomUUID } from 'node:crypto';
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';

@Injectable()
export class GrpcLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(GrpcLoggingInterceptor.name);

  intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Observable<any> | Promise<Observable<any>> {
    const handler = context.getHandler().name;
    const args = context.getArgs()[0];
    const start = Date.now();
    const requestId = randomUUID();

    this.logger.log({
      requestId,
      handler,
      args,
    });

    return next.handle().pipe(
      tap((_res) => {
        this.logger.log({
          requestId,
          handler,
          duration: `${Date.now() - start}ms`,
        });
      }),
    );
  }
}
