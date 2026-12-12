CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO "user" (id, nama, email, status, password, role)
VALUES (
    'USR-001',
    'Norma Ufiati',
    'admin@lapislabu.test',
    'Aktif',
    crypt('admin123', gen_salt('bf')),
    'Owner'
);

INSERT INTO "user" (id, nama, email, status, password, role)
VALUES (
    'USR-002',
    'Fani',
    'owner@lapislabu.test',
    'Aktif',
    crypt('owner123', gen_salt('bf')),
    'Owner'
);