import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GetSubscribersCountQuery } from './get-subscribers-count.query';
import { SubscriptionOrmEntity } from '../../../infrastructure/persistence/typeorm/entities/subscription.orm-entity';

@QueryHandler(GetSubscribersCountQuery)
export class GetSubscribersCountHandler implements IQueryHandler<GetSubscribersCountQuery, number> {
  private readonly logger = new Logger(GetSubscribersCountHandler.name);

  constructor(private readonly dataSource: DataSource) {}

  async execute(query: GetSubscribersCountQuery): Promise<number> {
    this.logger.log(`Getting subscribers count for user: ${query.userId}`);

    const count = await this.dataSource
      .getRepository(SubscriptionOrmEntity)
      .count({
        where: { subscribedToId: query.userId },
      });

    this.logger.log(`✅ Subscribers count: ${count}`);
    return count;
  }
}
