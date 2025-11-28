/**
 * Creator Application Repository
 * 
 * Infrastructure: TypeORM repository for creator applications
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatorApplicationOrmEntity, ApplicationStatus } from '../entities/creator-application.orm-entity';

@Injectable()
export class CreatorApplicationRepository {
  constructor(
    @InjectRepository(CreatorApplicationOrmEntity)
    private readonly repository: Repository<CreatorApplicationOrmEntity>,
  ) {}

  async create(data: {
    userId: string;
    displayName: string;
    bio: string;
    contentCategory: string;
    socialLinks?: string;
    websiteUrl?: string;
  }): Promise<CreatorApplicationOrmEntity> {
    const application = this.repository.create({
      ...data,
      status: ApplicationStatus.PENDING,
    });
    return this.repository.save(application);
  }

  async findPendingByUserId(userId: string): Promise<CreatorApplicationOrmEntity | null> {
    return this.repository.findOne({
      where: { userId, status: ApplicationStatus.PENDING },
    });
  }

  async findById(id: string): Promise<CreatorApplicationOrmEntity | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async findAllPending(): Promise<CreatorApplicationOrmEntity[]> {
    return this.repository.find({
      where: { status: ApplicationStatus.PENDING },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findAll(): Promise<CreatorApplicationOrmEntity[]> {
    return this.repository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async approve(id: string, reviewedBy: string): Promise<void> {
    await this.repository.update(id, {
      status: ApplicationStatus.APPROVED,
      reviewedBy,
      reviewedAt: new Date(),
    });
  }

  async reject(id: string, reviewedBy: string, reason?: string): Promise<void> {
    await this.repository.update(id, {
      status: ApplicationStatus.REJECTED,
      reviewedBy,
      reviewedAt: new Date(),
      rejectionReason: reason,
    });
  }
}
