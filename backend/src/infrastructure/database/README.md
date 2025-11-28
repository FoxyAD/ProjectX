# Database Migrations

## Overview

This project uses TypeORM migrations for database schema management. All schema changes MUST go through migrations - never use `synchronize: true` in production.

## Migration Files

Migrations are located in `/src/infrastructure/database/migrations/` and follow this naming pattern:
```
{timestamp}-{DescriptiveName}.ts
```

### Current Migrations (in order):

1. **1700000000000-CreateUsersTable.ts**
   - Creates `users` table
   - Indexes: email, role
   - Supports: RBAC (USER, CREATOR, MODERATOR, ADMIN)

2. **1700000001000-CreateVideosTable.ts**
   - Creates `videos` table
   - Foreign key: uploadedBy → users.id
   - Indexes: status, uploadedBy
   - Supports: HLS streaming, thumbnails, view counting

3. **1700000002000-CreateGrabJobsTable.ts**
   - Creates `grab_jobs` table
   - Foreign keys: videoId → videos.id, createdBy → users.id
   - Indexes: status, source, videoId
   - Supports: Pornhub, xHamster, xVideos grabbing

4. **1700000003000-CreateTranscodeJobsTable.ts**
   - Creates `transcode_jobs` table
   - Foreign key: videoId → videos.id
   - Indexes: status, videoId
   - Supports: HLS transcoding with multiple qualities

5. **1731785000000-CreateCategoriesAndTagsTables.ts**
   - Creates `categories` and `tags` tables
   - Creates junction tables: `video_categories`, `video_tags`
   - Foreign keys with CASCADE delete
   - Indexes: slug, name, isActive

## Commands

### Run pending migrations
```bash
npm run migration:run
```

### Create a new migration
```bash
npm run migration:generate -- src/infrastructure/database/migrations/MyNewMigration
```

### Revert last migration
```bash
npm run migration:revert
```

### Show migration status
```bash
docker compose exec postgres psql -U postgres -d adult_tube_dev -c "SELECT * FROM migrations ORDER BY timestamp;"
```

## Database Schema

### Core Tables
- `users` - User accounts (auth, roles)
- `videos` - Video metadata
- `categories` - Video categories
- `tags` - Video tags
- `video_categories` - Many-to-many: videos ↔ categories
- `video_tags` - Many-to-many: videos ↔ tags

### Job Tables
- `grab_jobs` - Video grabbing queue
- `transcode_jobs` - Video transcoding queue

### System Tables
- `migrations` - Migration tracking (managed by TypeORM)

## Important Notes

### ⚠️ Production Rules

1. **NEVER use `synchronize: true` in production**
   - Risk of data loss
   - No rollback capability
   - No change tracking

2. **Always create migrations for schema changes**
   ```typescript
   // ❌ DON'T: Change entity and rely on synchronize
   @Column({ type: 'varchar', length: 300 }) // Changed from 200
   title: string;
   
   // ✅ DO: Create migration
   await queryRunner.query(`
     ALTER TABLE videos 
     ALTER COLUMN title TYPE varchar(300);
   `);
   ```

3. **Test migrations on staging first**
   - Run migration on staging
   - Verify data integrity
   - Test rollback
   - Then apply to production

4. **Always implement `down()` method**
   - Enables rollback
   - Critical for production safety

### Development Workflow

1. **Modify ORM Entity**
   ```typescript
   // backend/src/modules/video/infrastructure/persistence/typeorm/entities/video.orm-entity.ts
   @Column({ type: 'varchar', length: 300 })
   newField: string;
   ```

2. **Generate Migration**
   ```bash
   npm run migration:generate -- src/infrastructure/database/migrations/AddNewField
   ```

3. **Review Generated Migration**
   - Check `up()` method
   - Check `down()` method
   - Test locally

4. **Run Migration**
   ```bash
   npm run migration:run
   ```

5. **Commit Both Files**
   - ORM entity changes
   - Migration file

## Data Source Configuration

TypeORM uses `/src/infrastructure/database/data-source.ts` for CLI commands:

```typescript
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  // ... configuration
  synchronize: false, // ← ALWAYS false!
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
});
```

## Troubleshooting

### Migration failed
```bash
# Check migration status
docker compose exec postgres psql -U postgres -d adult_tube_dev -c "SELECT * FROM migrations;"

# Manually mark as failed/incomplete
docker compose exec postgres psql -U postgres -d adult_tube_dev -c "DELETE FROM migrations WHERE name = 'FailedMigration1234567890';"

# Rerun
npm run migration:run
```

### Database out of sync
```bash
# This should NEVER happen in production!
# In development only:
docker compose down -v  # Drops all data!
docker compose up -d
npm run migration:run
```

## References

- [TypeORM Migrations Documentation](https://typeorm.io/migrations)
- Project: `01-MASTER-PLAN.md` - Database strategy
- Project: `02-ADR.md` - ADR-006 (Database choices)
