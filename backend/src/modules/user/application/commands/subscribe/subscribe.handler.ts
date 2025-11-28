import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { SubscribeCommand } from './subscribe.command';
import { SubscriptionOrmEntity } from '../../../infrastructure/persistence/typeorm/entities/subscription.orm-entity';

@CommandHandler(SubscribeCommand)
export class SubscribeHandler implements ICommandHandler<SubscribeCommand> {
  private readonly logger = new Logger(SubscribeHandler.name);

  constructor(private readonly dataSource: DataSource) {}

  async execute(command: SubscribeCommand): Promise<void> {
    this.logger.log(`User ${command.subscriberId} subscribing to ${command.subscribedToId}`);

    if (command.subscriberId === command.subscribedToId) {
      throw new BadRequestException('Cannot subscribe to yourself');
    }

    const subscriptionRepository = this.dataSource.getRepository(SubscriptionOrmEntity);

    // Check if already subscribed
    const existing = await subscriptionRepository.findOne({
      where: {
        subscriberId: command.subscriberId,
        subscribedToId: command.subscribedToId,
      },
    });

    if (existing) {
      this.logger.log('Already subscribed, skipping');
      return;
    }

    // Create subscription using raw SQL to handle ON CONFLICT
    await this.dataSource.query(
      `INSERT INTO subscriptions (id, subscriber_id, subscribed_to_id, created_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (subscriber_id, subscribed_to_id) DO NOTHING`,
      [uuidv4(), command.subscriberId, command.subscribedToId]
    );

    this.logger.log(`✅ Subscription created`);
  }
}
