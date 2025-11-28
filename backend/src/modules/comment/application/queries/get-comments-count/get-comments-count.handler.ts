import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GetCommentsCountQuery } from './get-comments-count.query';
import { CommentEntity } from '../../../infrastructure/persistence/typeorm/comment.orm-entity';

@QueryHandler(GetCommentsCountQuery)
export class GetCommentsCountHandler implements IQueryHandler<GetCommentsCountQuery, number> {
  private readonly logger = new Logger(GetCommentsCountHandler.name);

  constructor(private readonly dataSource: DataSource) {}

  async execute(query: GetCommentsCountQuery): Promise<number> {
    this.logger.log(`Getting comments count - userId: ${query.userId}, videoId: ${query.videoId}`);

    const queryBuilder = this.dataSource
      .getRepository(CommentEntity)
      .createQueryBuilder('comment');

    if (query.userId) {
      queryBuilder.where('comment.userId = :userId', { userId: query.userId });
    }

    if (query.videoId) {
      queryBuilder.andWhere('comment.videoId = :videoId', { videoId: query.videoId });
    }

    const count = await queryBuilder.getCount();

    this.logger.log(`✅ Comments count: ${count}`);
    return count;
  }
}
