import { randomUUID } from 'node:crypto';
import { Logger } from '@nestjs/common';
import {
  ApolloServerPlugin,
  BaseContext,
  GraphQLRequestContext,
  GraphQLRequestListener,
} from '@apollo/server';

export class GqlLoggingPlugin implements ApolloServerPlugin {
  private readonly logger = new Logger(GqlLoggingPlugin.name);

  async requestDidStart(
    requestContext: GraphQLRequestContext<BaseContext>,
  ): Promise<void | GraphQLRequestListener<BaseContext>> {
    const { request } = requestContext;
    const start = Date.now();
    const requestId = randomUUID();

    this.logger.log({
      requestId,
      headers: request.http?.headers,
      query: request?.query,
      variables: request?.variables,
    });

    return {
      willSendResponse: async (responseContext) => {
        const duration = Date.now() - start;
        this.logger.log({
          requestId,
          query: request?.query,
          statusCode: responseContext.response?.http?.status || 200,
          duration: `${duration}ms`,
        });
      },
    };
  }
}
