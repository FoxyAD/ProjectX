"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const typeorm_1 = require("typeorm");
const dotenv_1 = require("dotenv");
const category_orm_entity_1 = require("../src/modules/category/infrastructure/persistence/typeorm/entities/category.orm-entity");
const tag_orm_entity_1 = require("../src/modules/category/infrastructure/persistence/typeorm/entities/tag.orm-entity");
(0, dotenv_1.config)({ path: '.env' });
const AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_DATABASE || 'adult_tube_dev',
    entities: [category_orm_entity_1.CategoryOrmEntity, tag_orm_entity_1.TagOrmEntity],
});
async function seed() {
    console.log('🌱 Starting seed...');
    await AppDataSource.initialize();
    console.log('✅ Database connected');
    const categoryRepo = AppDataSource.getRepository(category_orm_entity_1.CategoryOrmEntity);
    const tagRepo = AppDataSource.getRepository(tag_orm_entity_1.TagOrmEntity);
    await categoryRepo.delete({});
    await tagRepo.delete({});
    console.log('🗑️  Cleared existing data');
    const categories = [
        {
            id: '11111111-1111-1111-1111-111111111111',
            name: 'Amateur',
            slug: 'amateur',
            description: 'Amateur adult content',
            video_count: 0,
            is_active: true,
            created_at: new Date(),
            updated_at: new Date(),
        },
        {
            id: '22222222-2222-2222-2222-222222222222',
            name: 'Professional',
            slug: 'professional',
            description: 'Professional studio productions',
            video_count: 0,
            is_active: true,
            created_at: new Date(),
            updated_at: new Date(),
        },
        {
            id: '33333333-3333-3333-3333-333333333333',
            name: 'European',
            slug: 'european',
            description: 'European content',
            video_count: 0,
            is_active: true,
            created_at: new Date(),
            updated_at: new Date(),
        },
        {
            id: '44444444-4444-4444-4444-444444444444',
            name: 'Asian',
            slug: 'asian',
            description: 'Asian content',
            video_count: 0,
            is_active: true,
            created_at: new Date(),
            updated_at: new Date(),
        },
        {
            id: '55555555-5555-5555-5555-555555555555',
            name: 'Latina',
            slug: 'latina',
            description: 'Latina content',
            video_count: 0,
            is_active: true,
            created_at: new Date(),
            updated_at: new Date(),
        },
    ];
    await categoryRepo.save(categories);
    console.log(`✅ Created ${categories.length} categories`);
    const tags = [
        { id: 'tag-1111-1111-1111-111111111111', name: 'HD', slug: 'hd', video_count: 0, created_at: new Date() },
        { id: 'tag-2222-2222-2222-222222222222', name: '4K', slug: '4k', video_count: 0, created_at: new Date() },
        { id: 'tag-3333-3333-3333-333333333333', name: 'Blonde', slug: 'blonde', video_count: 0, created_at: new Date() },
        { id: 'tag-4444-4444-4444-444444444444', name: 'Brunette', slug: 'brunette', video_count: 0, created_at: new Date() },
        { id: 'tag-5555-5555-5555-555555555555', name: 'Redhead', slug: 'redhead', video_count: 0, created_at: new Date() },
        { id: 'tag-6666-6666-6666-666666666666', name: 'Outdoor', slug: 'outdoor', video_count: 0, created_at: new Date() },
        { id: 'tag-7777-7777-7777-777777777777', name: 'POV', slug: 'pov', video_count: 0, created_at: new Date() },
        { id: 'tag-8888-8888-8888-888888888888', name: 'Compilation', slug: 'compilation', video_count: 0, created_at: new Date() },
    ];
    await tagRepo.save(tags);
    console.log(`✅ Created ${tags.length} tags`);
    await AppDataSource.destroy();
    console.log('🎉 Seed complete!');
}
seed().catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
});
//# sourceMappingURL=seed-categories-tags.js.map