-- Seed Test Users
-- Run: docker compose exec postgres psql -U postgres -d adult_tube_dev -f /scripts/seed-users.sql

-- Clear existing test users (optional)
-- DELETE FROM users WHERE email LIKE '%@test.com';

-- NOTE: Password is hashed with bcrypt
-- The password for all test users is: "password123"
-- Hash generated with: bcrypt.hash('password123', 10)
-- Hash: $2b$10$rN3qY8kZX5JHxYqZvXQ5/.VGX0FXqHQX3qHQX3qHQX3qHQX3qHQX3e

-- Admin User
INSERT INTO users (id, email, password, role, created_at, updated_at) VALUES
(gen_random_uuid(), 'admin@test.com', '$2b$10$leuidRBW5F.cvHL4DEmMDuhYQRTL7aGJL4VRteqtaXCA30DvTpgxS', 'ADMIN', NOW(), NOW())
ON CONFLICT (email) DO NOTHING;

-- Regular User
INSERT INTO users (id, email, password, role, created_at, updated_at) VALUES
(gen_random_uuid(), 'user@test.com', '$2b$10$leuidRBW5F.cvHL4DEmMDuhYQRTL7aGJL4VRteqtaXCA30DvTpgxS', 'USER', NOW(), NOW())
ON CONFLICT (email) DO NOTHING;

-- Display results
SELECT email, role FROM users WHERE email LIKE '%@test.com';
