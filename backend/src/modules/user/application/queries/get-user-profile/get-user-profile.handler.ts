import { QueryHandler, IQueryHandler, QueryBus } from '@nestjs/cqrs';
import { Logger, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GetUserProfileQuery } from './get-user-profile.query';
import { UserOrmEntity } from '../../../infrastructure/persistence/typeorm/entities/user.orm-entity';
import { GetCommentsCountQuery } from '../../../../comment/application/queries/get-comments-count/get-comments-count.query';
import { GetSubscribersCountQuery } from '../get-subscribers-count/get-subscribers-count.query';

@QueryHandler(GetUserProfileQuery)
export class GetUserProfileHandler implements IQueryHandler<GetUserProfileQuery> {
  private readonly logger = new Logger(GetUserProfileHandler.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly queryBus: QueryBus,
  ) {}

  async execute(query: GetUserProfileQuery): Promise<any> {
    this.logger.log(`Getting profile for user: ${query.userId}`);

    const userRepository = this.dataSource.getRepository(UserOrmEntity);
    
    const user = await userRepository.findOne({
      where: { id: query.userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Get user's comments count
    let commentsCount = 0;
    try {
      const commentsCountQuery = new GetCommentsCountQuery(user.id);
      commentsCount = await this.queryBus.execute(commentsCountQuery);
    } catch (error: any) {
      this.logger.warn(`Failed to fetch comments count: ${error.message}`);
    }

    // Get user's subscribers count
    let subscribersCount = 0;
    try {
      const subscribersCountQuery = new GetSubscribersCountQuery(user.id);
      subscribersCount = await this.queryBus.execute(subscribersCountQuery);
    } catch (error: any) {
      this.logger.warn(`Failed to fetch subscribers count: ${error.message}`);
    }

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
      avatar: user.avatar,
      bio: user.bio,
      location: user.location,
      website: user.website,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      commentsCount,
      subscribersCount,
    };
  }
}
