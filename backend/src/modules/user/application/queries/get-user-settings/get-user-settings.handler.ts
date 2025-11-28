import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { GetUserSettingsQuery } from './get-user-settings.query';
import { UserSettingsOrmEntity } from '../../../infrastructure/persistence/typeorm/entities/user-settings.orm-entity';

@QueryHandler(GetUserSettingsQuery)
export class GetUserSettingsHandler implements IQueryHandler<GetUserSettingsQuery> {
  private readonly logger = new Logger(GetUserSettingsHandler.name);

  constructor(private readonly dataSource: DataSource) {}

  async execute(query: GetUserSettingsQuery): Promise<UserSettingsOrmEntity> {
    this.logger.log(`Getting settings for user: ${query.userId}`);

    const settingsRepository = this.dataSource.getRepository(UserSettingsOrmEntity);

    let settings = await settingsRepository.findOne({
      where: { userId: query.userId },
    });

    // If no settings exist, create default settings
    if (!settings) {
      settings = settingsRepository.create({
        userId: query.userId,
        // Defaults are set in entity
      });
      await settingsRepository.save(settings);
      this.logger.log(`Created default settings for user: ${query.userId}`);
    }

    return settings;
  }
}
