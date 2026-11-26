DROP TABLE IF EXISTS ai_logs;   
DROP TABLE IF EXISTS detail_pengeluaran;
DROP TABLE IF EXISTS pengeluaran;
DROP TABLE IF EXISTS produk;
DROP TABLE IF EXISTS kategori_barang;
DROP TABLE IF EXISTS "user";
CREATE TABLE "user" (
    id        VARCHAR(50)  PRIMARY KEY,
    nama      VARCHAR(100) NOT NULL,
    email     VARCHAR(100) NOT NULL UNIQUE,
    status    VARCHAR(10)  NOT NULL
              CHECK (status IN ('Aktif', 'Nonaktif')),
    password  VARCHAR(255) NOT NULL,
    role      VARCHAR(10)  NOT NULL
              CHECK (role IN ('Owner', 'Admin'))
);
CREATE TABLE kategori_barang (
    id             VARCHAR(50)  PRIMARY KEY,
    nama_kategori  VARCHAR(50)  NOT NULL UNIQUE
                   CHECK (nama_kategori IN ('Bahan Baku', 'Kemasan', 'Operasional', 'Lainnya'))
);
CREATE TABLE produk (
    id             VARCHAR(50)   PRIMARY KEY,
    id_kategori    VARCHAR(50)   NOT NULL
                   REFERENCES kategori_barang(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    nama_barang    VARCHAR(150)  NOT NULL,
    satuan_harga   INTEGER       NOT NULL CHECK (satuan_harga >= 0),
    jumlah_barang  NUMERIC(10,2) NOT NULL CHECK (jumlah_barang > 0),
    subtotal       BIGINT        NOT NULL CHECK (subtotal >= 0)
);
CREATE TABLE pengeluaran (
    id            VARCHAR(50)  PRIMARY KEY,
    id_user       VARCHAR(50)  NOT NULL
                  REFERENCES "user"(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    total_harga   BIGINT       NOT NULL CHECK (total_harga >= 0),
    tanggal_nota  DATE         NOT NULL,
    lampiran      VARCHAR(500),
    catatan       TEXT,
    nama_toko     VARCHAR(150)
);
CREATE TABLE detail_pengeluaran (
    id              VARCHAR(50) PRIMARY KEY,
    id_pengeluaran  VARCHAR(50) NOT NULL
                    REFERENCES pengeluaran(id) ON UPDATE CASCADE ON DELETE CASCADE,
    id_produk       VARCHAR(50) NOT NULL
                    REFERENCES produk(id) ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE ai_logs (
    id           VARCHAR(50)  PRIMARY KEY,
    id_user      VARCHAR(50)  NOT NULL
                 REFERENCES "user"(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    lampiran     VARCHAR(500),
    hasil        TEXT,
    status       VARCHAR(20)  NOT NULL
                 CHECK (status IN ('success', 'failed', 'timeout')),
    pesan_error  TEXT,
    durasi_ms    INTEGER      CHECK (durasi_ms >= 0),
    dibuat_pada  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pengeluaran_id_user      ON pengeluaran(id_user);
CREATE INDEX idx_pengeluaran_tanggal_nota ON pengeluaran(tanggal_nota);
CREATE INDEX idx_produk_id_kategori       ON produk(id_kategori);
CREATE INDEX idx_detail_id_pengeluaran    ON detail_pengeluaran(id_pengeluaran);
CREATE INDEX idx_detail_id_produk         ON detail_pengeluaran(id_produk);
CREATE INDEX idx_ai_logs_id_user          ON ai_logs(id_user);
CREATE INDEX idx_ai_logs_dibuat_pada      ON ai_logs(dibuat_pada);
INSERT INTO kategori_barang (id, nama_kategori) VALUES
    ('KAT-001', 'Bahan Baku'),
    ('KAT-002', 'Kemasan'),
    ('KAT-003', 'Operasional'),
    ('KAT-004', 'Lainnya');
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' ORDER BY table_name;
