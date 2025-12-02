/**
 * Category Module
 * 
 * Register all category-related components (DDD bounded context)
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CqrsModule } from '@nestjs/cqrs';
import { CategoryOrmEntity } from './infrastructure/persistence/typeorm/entities/category.orm-entity';
import { TagOrmEntity } from './infrastructure/persistence/typeorm/entities/tag.orm-entity';
import { CategoryRepository } from './infrastructure/persistence/typeorm/repositories/category.repository';
import { TagRepository } from './infrastructure/persistence/typeorm/repositories/tag.repository';
import { CategoryController } from './presentation/http/controllers/category.controller';
import { TagController } from './presentation/http/controllers/tag.controller';
import { CATEGORY_REPOSITORY } from './domain/repositories/category.repository.interface';

// Category Command Handlers
import { CreateCategoryHandler } from './application/commands/create-category/create-category.handler';
import { UpdateCategoryHandler } from './application/commands/update-category/update-category.handler';
import { DeleteCategoryHandler } from './application/commands/delete-category/delete-category.handler';

// Category Query Handlers
import { GetAllCategoriesHandler } from './application/queries/get-all-categories/get-all-categories.handler';
import { GetActiveCategoriesHandler } from './application/queries/get-active-categories/get-active-categories.handler';
import { GetCategoryBySlugHandler } from './application/queries/get-category-by-slug/get-category-by-slug.handler';

// Tag Command Handlers
import { CreateTagHandler } from './application/commands/create-tag/create-tag.handler';
import { DeleteTagHandler } from './application/commands/delete-tag/delete-tag.handler';
import { UpdateVideoCategoryCountHandler } from './application/commands/update-video-count/update-video-count.handler';

// Tag Query Handlers
import { GetAllTagsHandler } from './application/queries/get-all-tags/get-all-tags.handler';
import { GetTagBySlugHandler } from './application/queries/get-tag-by-slug/get-tag-by-slug.handler';

const CommandHandlers = [
  // Category
  CreateCategoryHandler,
  UpdateCategoryHandler,
  DeleteCategoryHandler,
  UpdateVideoCategoryCountHandler,
  // Tag
  CreateTagHandler,
  DeleteTagHandler,
];

const QueryHandlers = [
  // Category
  GetAllCategoriesHandler,
  GetActiveCategoriesHandler,
  GetCategoryBySlugHandler,
  // Tag
  GetAllTagsHandler,
  GetTagBySlugHandler,
];

@Module({
  imports: [
    TypeOrmModule.forFeature([CategoryOrmEntity, TagOrmEntity]),
    CqrsModule,
  ],
  controllers: [
    CategoryController,
    TagController,
  ],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    {
      provide: CATEGORY_REPOSITORY,
      useClass: CategoryRepository,
    },
    {
      provide: 'ITagRepository',
      useClass: TagRepository,
    },
  ],
  exports: [
    CATEGORY_REPOSITORY,
    'ITagRepository',
  ],
})
export class CategoryModule {}
