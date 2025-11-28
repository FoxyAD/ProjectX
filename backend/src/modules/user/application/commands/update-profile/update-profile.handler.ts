import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UpdateProfileCommand } from './update-profile.command';
import { UserOrmEntity } from '../../../infrastructure/persistence/typeorm/entities/user.orm-entity';

@CommandHandler(UpdateProfileCommand)
export class UpdateProfileHandler implements ICommandHandler<UpdateProfileCommand> {
  private readonly logger = new Logger(UpdateProfileHandler.name);

  constructor(private readonly dataSource: DataSource) {}

  async execute(command: UpdateProfileCommand): Promise<void> {
    this.logger.log(`Updating profile for user: ${command.userId}`);

    const userRepository = this.dataSource.getRepository(UserOrmEntity);
    
    const user = await userRepository.findOne({
      where: { id: command.userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Update only provided fields
    if (command.data.username !== undefined) {
      user.username = command.data.username;
    }
    if (command.data.displayName !== undefined) {
      user.displayName = command.data.displayName;
    }
    if (command.data.bio !== undefined) {
      user.bio = command.data.bio;
    }
    if (command.data.location !== undefined) {
      user.location = command.data.location;
    }
    if (command.data.website !== undefined) {
      user.website = command.data.website;
    }
    if (command.data.avatar !== undefined) {
      user.avatar = command.data.avatar;
    }

    await userRepository.save(user);

    this.logger.log(`✅ Profile updated for user: ${command.userId}`);
  }
}
