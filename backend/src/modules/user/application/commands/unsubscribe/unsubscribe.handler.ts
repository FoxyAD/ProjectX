import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UnsubscribeCommand } from './unsubscribe.command';
import { SubscriptionOrmEntity } from '../../../infrastructure/persistence/typeorm/entities/subscription.orm-entity';

@CommandHandler(UnsubscribeCommand)
export class UnsubscribeHandler implements ICommandHandler<UnsubscribeCommand> {
  private readonly logger = new Logger(UnsubscribeHandler.name);

  constructor(private readonly dataSource: DataSource) {}

  async execute(command: UnsubscribeCommand): Promise<void> {
    this.logger.log(`User ${command.subscriberId} unsubscribing from ${command.subscribedToId}`);

    const subscriptionRepository = this.dataSource.getRepository(SubscriptionOrmEntity);

    await subscriptionRepository.delete({
      subscriberId: command.subscriberId,
      subscribedToId: command.subscribedToId,
    });

    this.logger.log(`✅ Unsubscribed successfully`);
  }
}
