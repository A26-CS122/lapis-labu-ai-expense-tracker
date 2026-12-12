// ============================================================================
// transaksiApi.js
// Ambil data transaksi dari SUMBER YANG SAMA dengan dashboard Streamlit (Beranda):
//   1) FastAPI  : GET {VITE_API_BASE_URL}/transaksi
//   2) Cadangan : Supabase REST tabel detail_pengeluaran (+ pengeluaran, produk, kategori)
// Lalu dibersihkan dengan aturan yang sama seperti standarisasi_df() di Python,
// supaya angka di menu Laporan React == angka di Beranda Streamlit.
//
// .env (React / Vite):
//   VITE_API_BASE_URL=https://.../api/v1        <- sumber utama (FastAPI)
//   (opsional, cadangan kalau API mati)
//   VITE_SUPABASE_URL=https://xxxx.supabase.co
//   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...  <- JANGAN pakai sb_secret_ di frontend
// ============================================================================

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1").replace(/\/+$/, "");
const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || "").replace(/\/+$/, "");
const _SUPABASE_KEY_RAW =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || "";
// Kunci rahasia (sb_secret_ / service_role) TIDAK BOLEH dipakai di browser -> diabaikan
const SUPABASE_KEY = _SUPABASE_KEY_RAW.startsWith("sb_secret_") ? "" : _SUPABASE_KEY_RAW;
if (_SUPABASE_KEY_RAW.startsWith("sb_secret_")) {
    console.warn("[transaksiApi] Secret key Supabase terdeteksi di frontend dan diabaikan. Pakai publishable key.");
}

const KATEGORI_MAP = {
    "bahan baku": "Bahan Baku",
    bahan_baku: "Bahan Baku",
    kemasan: "Kemasan",
    packaging: "Kemasan",
    operasional: "Operasional",
    lainnya: "Lainnya",
};

// ---------------------------------------------------------------------------
// Helper pembersih (port dari Python)
// ---------------------------------------------------------------------------
export function parseAngka(val) {
    if (val === null || val === undefined) return 0;
    if (typeof val === "number") return Number.isFinite(val) ? val : 0;
    let t = String(val).trim().replace(/[^\d,.-]/g, "");
    if (!t) return 0;
    if (t.includes(",") && t.includes(".")) {
        t = t.replace(/\./g, "").replace(",", ".");
    } else if (t.includes(".") && t.split(".").pop().length === 3) {
        t = t.replace(/\./g, "");
    } else if (t.includes(",")) {
        t = t.split(",").pop().length === 3 ? t.replace(/,/g, "") : t.replace(",", ".");
    }
    const n = parseFloat(t);
    return Number.isFinite(n) ? n : 0;
}

function bersihkanTeks(val, def) {
    if (val === null || val === undefined) return def;
    const t = String(val).replace(/\s+/g, " ").trim();
    if (!t || ["none", "nan", "null", "-"].includes(t.toLowerCase())) return def;
    return t;
}

function bersihkanKategori(val) {
    const t = bersihkanTeks(val, "Lainnya");
    if (t === "Lainnya") return t;
    return KATEGORI_MAP[t.toLowerCase()] || t.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
}

function parseTanggal(val) {
    if (!val) return null;
    if (val instanceof Date) return Number.isNaN(val.getTime()) ? null : val;
    const s = String(val).trim();
    // ISO: 2026-11-30 atau 2026-11-30T10:00:00
    const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
    // dd/mm/yyyy atau dd-mm-yyyy
    const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
    if (dmy) return new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? null : d;
}

function keISO(d) {
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function ambil(obj, kunciList) {
    for (const k of kunciList) {
        if (obj[k] !== undefined && obj[k] !== null && obj[k] !== "") return obj[k];
    }
    return undefined;
}

// ---------------------------------------------------------------------------
// Standarisasi -> bentuk baris yang dipakai React
// {
//   id, idPengeluaran,
//   tanggal: "YYYY-MM-DD", tanggalDate: Date,
//   namaToko, namaBarang, kategori,
//   jumlah, hargaSatuan, total
// }
// ---------------------------------------------------------------------------
export function standarisasiTransaksi(rawList) {
    if (!Array.isArray(rawList)) return [];
    const hasil = [];

    for (const r of rawList) {
        if (!r || typeof r !== "object") continue;
        const low = {};
        for (const [k, v] of Object.entries(r)) low[String(k).trim().toLowerCase()] = v;

        const tgl = parseTanggal(ambil(low, ["tanggal_nota", "tanggal_transaksi", "tgl_nota", "tanggal", "tgl", "date"]));
        if (!tgl) continue;

        const namaBarang = bersihkanTeks(ambil(low, ["nama_barang", "produk", "barang", "item", "bahan"]), "");
        if (!namaBarang) continue;

        let jumlah = parseAngka(ambil(low, ["jumlah_barang", "jumlah", "qty", "kuantitas"]) ?? 1);
        if (jumlah <= 0) jumlah = 1;
        let hargaSatuan = Math.max(0, parseAngka(ambil(low, ["satuan_harga", "harga_satuan", "harga"])));
        const subtotal = Math.max(0, parseAngka(ambil(low, ["subtotal"])));
        let total = Math.max(0, parseAngka(ambil(low, ["total_harga", "total", "nominal"])));

        if (total <= 0 && subtotal > 0) total = subtotal;
        if (hargaSatuan <= 0 && total > 0) hargaSatuan = total / jumlah;
        if (total <= 0 && hargaSatuan > 0) total = hargaSatuan * jumlah;
        if (total <= 0 && hargaSatuan <= 0) continue;

        hasil.push({
            id: ambil(low, ["id_detail", "id"]) ?? null,
            idPengeluaran: ambil(low, ["id_pengeluaran"]) ?? null,
            tanggal: keISO(tgl),
            tanggalDate: tgl,
            namaToko: bersihkanTeks(ambil(low, ["nama_toko", "toko", "pemasok", "supplier", "vendor"]), "Toko UMKM"),
            namaBarang,
            kategori: bersihkanKategori(ambil(low, ["nama_kategori", "kategori", "category"])),
            jumlah,
            hargaSatuan,
            total,
        });
    }

    // Buang duplikat (sama seperti drop_duplicates di Python)
    const adaId = hasil.some((x) => x.id !== null);
    const seen = new Set();
    const unik = hasil.filter((x) => {
        const key = adaId
            ? `id:${x.id}`
            : [x.tanggal, x.namaToko, x.namaBarang, x.jumlah, x.hargaSatuan, x.total].join("|");
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });

    // Terbaru di atas
    unik.sort((a, b) => {
        const d = b.tanggalDate - a.tanggalDate;
        if (d !== 0) return d;
        return (Number(b.id) || 0) - (Number(a.id) || 0);
    });
    return unik;
}

// ---------------------------------------------------------------------------
// Sumber 1: FastAPI
// ---------------------------------------------------------------------------
async function ambilDariApi(signal) {
    const res = await fetch(`${API_BASE_URL}/transaksi`, { signal });
    if (!res.ok) throw new Error(`API /transaksi gagal (${res.status})`);
    let data = await res.json();
    if (data && !Array.isArray(data)) data = data.data || data.items || data.transaksi || [];
    return Array.isArray(data) ? data : [];
}

// ---------------------------------------------------------------------------
// Sumber 2: Supabase REST (struktur sama dengan _fetch_supabase_rest_fallback)
// ---------------------------------------------------------------------------
async function ambilDariSupabase(signal) {
    if (!SUPABASE_URL || !SUPABASE_KEY) return [];
    const select =
        "id,id_pengeluaran,id_produk," +
        "pengeluaran(id,tanggal_nota,total_harga,nama_toko,catatan)," +
        "produk(id,nama_barang,satuan_harga,jumlah_barang,subtotal,kategori_barang(id,nama_kategori))";

    const rows = [];
    const pageSize = 1000;
    let offset = 0;

    for (; ;) {
        const params = new URLSearchParams({ select, order: "id.asc", offset: String(offset), limit: String(pageSize) });
        const res = await fetch(`${SUPABASE_URL}/rest/v1/detail_pengeluaran?${params}`, {
            signal,
            headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
        });
        if (!res.ok) throw new Error(`Supabase gagal (${res.status})`);
        const batch = await res.json();
        if (!Array.isArray(batch) || batch.length === 0) break;

        for (const row of batch) {
            let peng = Array.isArray(row.pengeluaran) ? row.pengeluaran[0] : row.pengeluaran;
            let prod = Array.isArray(row.produk) ? row.produk[0] : row.produk;
            if (!peng || !prod) continue;
            let kat = Array.isArray(prod.kategori_barang) ? prod.kategori_barang[0] : prod.kategori_barang;
            kat = kat || {};
            const sub = prod.subtotal ?? peng.total_harga;
            rows.push({
                id_detail: row.id,
                id_pengeluaran: row.id_pengeluaran,
                tanggal_nota: peng.tanggal_nota,
                nama_toko: peng.nama_toko || "Toko UMKM",
                nama_barang: prod.nama_barang,
                satuan_harga: prod.satuan_harga,
                jumlah_barang: prod.jumlah_barang,
                total_harga: sub,
                subtotal: sub,
                nama_kategori: kat.nama_kategori || "Lainnya",
            });
        }
        if (batch.length < pageSize) break;
        offset += pageSize;
    }
    return rows;
}

// ---------------------------------------------------------------------------
// FUNGSI UTAMA yang dipanggil dari halaman Laporan
// ---------------------------------------------------------------------------
export async function fetchTransaksi({ signal } = {}) {
    let raw = [];
    let errApi = null;

    try {
        raw = await ambilDariApi(signal);
    } catch (e) {
        if (e.name === "AbortError") throw e;
        errApi = e;
    }

    if (raw.length === 0) {
        try {
            raw = await ambilDariSupabase(signal);
        } catch (e) {
            if (e.name === "AbortError") throw e;
            throw new Error(`Data gagal dimuat. API: ${errApi?.message || "kosong"} | Supabase: ${e.message}`, { cause: e });
        }
    }

    if (raw.length === 0 && errApi) {
        throw new Error(`Data gagal dimuat. ${errApi.message}`, { cause: errApi });
    }
    return standarisasiTransaksi(raw);
}

// Bulan terakhir yang punya data -> dipakai sebagai default filter periode
export function bulanTerakhirAdaData(rows) {
    if (!rows || rows.length === 0) return null;
    const d = rows[0].tanggalDate; // rows sudah urut terbaru di atas
    return { tahun: d.getFullYear(), bulan: d.getMonth() }; // bulan 0-11
}