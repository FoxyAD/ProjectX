import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { UserOrmEntity } from './user.orm-entity';

@Entity('subscriptions')
@Unique(['subscriberId', 'subscribedToId'])
export class SubscriptionOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'subscriber_id' })
  subscriberId: string;

  @ManyToOne(() => UserOrmEntity)
  @JoinColumn({ name: 'subscriber_id' })
  subscriber: UserOrmEntity;

  @Column({ name: 'subscribed_to_id' })
  subscribedToId: string;

  @ManyToOne(() => UserOrmEntity)
  @JoinColumn({ name: 'subscribed_to_id' })
  subscribedTo: UserOrmEntity;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
