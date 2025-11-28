# Database Scripts

## Available Scripts

| Script | Description |
|--------|-------------|
| `seed-production.sql` | Creates clean production DB |
| `reset-database.sql` | Truncates ALL tables (dev only!) |
| `setup-minio.sql` | Configures MinIO storage settings |

---

## Production Seed

Creează o bază de date curată pentru producție cu:
- 1 Admin user (admin@velled.com / admin123)
- 25 Categories
- 55 Tags
- 10 System settings

```bash
# Din directorul ProjectX:
docker exec -i adult-tube-postgres psql -U postgres -d adult_tube_dev < backend/scripts/seed-production.sql
```

## Reset Database

**⚠️ ATENȚIE: Șterge TOATE datele!**

```bash
# Din directorul ProjectX:
docker exec -i adult-tube-postgres psql -U postgres -d adult_tube_dev < backend/scripts/reset-database.sql
```

## Full Reset + Seed

Pentru a reseta complet și a repopula:

```bash
# Pas 1: Reset
docker exec -i adult-tube-postgres psql -U postgres -d adult_tube_dev < backend/scripts/reset-database.sql

# Pas 2: Seed
docker exec -i adult-tube-postgres psql -U postgres -d adult_tube_dev < backend/scripts/seed-production.sql
```

## Verificare

```bash
# Verifică datele:
docker exec adult-tube-postgres psql -U postgres -d adult_tube_dev -c "SELECT COUNT(*) FROM users;"
docker exec adult-tube-postgres psql -U postgres -d adult_tube_dev -c "SELECT COUNT(*) FROM categories;"
docker exec adult-tube-postgres psql -U postgres -d adult_tube_dev -c "SELECT COUNT(*) FROM tags;"
```

## Credențiale Admin

| Email | Password | Role |
|-------|----------|------|
| admin@velled.com | admin123 | ADMIN |

**IMPORTANT:** Schimbă parola admin în producție!

## Structura Tabelelor

| Tabel | Descriere |
|-------|-----------|
| users | Utilizatori (ADMIN, CREATOR, USER) |
| videos | Videouri uploadate |
| categories | 25 categorii (Amateur, Anal, Asian, etc.) |
| tags | 55 tag-uri (HD, 4K, POV, etc.) |
| comments | Comentarii la videouri |
| favorites | Videouri favorite |
| watch_history | Istoric vizionări |
| subscriptions | Abonamente la creatori |
| video_likes | Like-uri/Dislike-uri |
| transcode_jobs | Job-uri de transcodare |
| grab_jobs | Job-uri de download |
| system_settings | Setări sistem |
