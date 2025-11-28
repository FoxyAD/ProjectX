/**
 * Tag Repository Implementation
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { ITagRepository } from '../../../../domain/repositories/tag.repository.interface';
import { Tag } from '../../../../domain/entities/tag.entity';
import { TagOrmEntity } from '../entities/tag.orm-entity';

@Injectable()
export class TagRepository implements ITagRepository {
  constructor(
    @InjectRepository(TagOrmEntity)
    private readonly ormRepository: Repository<TagOrmEntity>,
  ) {}

  async save(tag: Tag): Promise<void> {
    const ormEntity = this.toORM(tag);
    await this.ormRepository.save(ormEntity);
  }

  async findById(id: string): Promise<Tag | null> {
    const ormEntity = await this.ormRepository.findOne({ where: { id } });
    return ormEntity ? this.toDomain(ormEntity) : null;
  }

  async findBySlug(slug: string): Promise<Tag | null> {
    const ormEntity = await this.ormRepository.findOne({ where: { slug } });
    return ormEntity ? this.toDomain(ormEntity) : null;
  }

  async findByName(name: string): Promise<Tag | null> {
    const ormEntity = await this.ormRepository.findOne({ where: { name } });
    return ormEntity ? this.toDomain(ormEntity) : null;
  }

  async findAll(): Promise<Tag[]> {
    const ormEntities = await this.ormRepository.find({
      order: { name: 'ASC' },
    });
    return ormEntities.map(entity => this.toDomain(entity));
  }

  async findByIds(ids: string[]): Promise<Tag[]> {
    const ormEntities = await this.ormRepository.find({
      where: { id: In(ids) },
    });
    return ormEntities.map(entity => this.toDomain(entity));
  }

  async delete(id: string): Promise<void> {
    await this.ormRepository.delete({ id });
  }

  async exists(slug: string): Promise<boolean> {
    const count = await this.ormRepository.count({ where: { slug } });
    return count > 0;
  }

  // Mappers
  private toDomain(orm: TagOrmEntity): Tag {
    return Tag.restore(orm.id, orm.name, orm.slug, orm.videoCount, orm.createdAt);
  }

  private toORM(domain: Tag): TagOrmEntity {
    const orm = new TagOrmEntity();
    orm.id = domain.id;
    orm.name = domain.name;
    orm.slug = domain.slug;
    orm.videoCount = domain.videoCount;
    orm.createdAt = domain.createdAt;
    return orm;
  }
}
