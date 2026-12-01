CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO "user" (id, nama, email, status, password, role)
VALUES (
    'USR-001',
    'Owner Lapis Labu',
    'owner@lapislabu.com',
    'Aktif',
    crypt('password123', gen_salt('bf')),
    'Owner'
);