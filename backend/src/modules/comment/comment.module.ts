/**
 * Comment Module
 */

import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommentEntity } from './infrastructure/persistence/typeorm/comment.orm-entity';
import { CommentLikeEntity } from './infrastructure/persistence/typeorm/comment-like.orm-entity';
import { CommentController } from './presentation/http/comment.controller';
import { CreateCommentHandler } from './application/commands/create-comment/create-comment.handler';
import { DeleteCommentHandler } from './application/commands/delete-comment/delete-comment.handler';
import { LikeCommentHandler } from './application/commands/like-comment/like-comment.handler';
import { DislikeCommentHandler } from './application/commands/dislike-comment/dislike-comment.handler';
import { RemoveLikeHandler } from './application/commands/remove-like/remove-like.handler';
import { GetCommentsHandler } from './application/queries/get-comments/get-comments.handler';
import { GetCommentsCountHandler } from './application/queries/get-comments-count/get-comments-count.handler';
import { GetCommentLikesHandler } from './application/queries/get-comment-likes/get-comment-likes.handler';

const CommandHandlers = [
  CreateCommentHandler,
  DeleteCommentHandler,
  LikeCommentHandler,
  DislikeCommentHandler,
  RemoveLikeHandler,
];
const QueryHandlers = [
  GetCommentsHandler,
  GetCommentsCountHandler,
  GetCommentLikesHandler,
];

@Module({
  imports: [CqrsModule, TypeOrmModule.forFeature([CommentEntity, CommentLikeEntity])],
  controllers: [CommentController],
  providers: [...CommandHandlers, ...QueryHandlers],
})
export class CommentModule {}
