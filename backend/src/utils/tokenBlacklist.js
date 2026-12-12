const tercabut = new Map();

const tambah = (jti, expDetik) => {
    if (!jti) return;
    tercabut.set(jti, expDetik * 1000);
};

const tercabutkah = (jti) => tercabut.has(jti);

const bersihkan = () => {
    const sekarang = Date.now();
    for (const [jti, kedaluwarsa] of tercabut) {
        if (kedaluwarsa <= sekarang) tercabut.delete(jti);
    }
};

const pengatur = setInterval(bersihkan, 10 * 60 * 1000);
pengatur.unref();

module.exports = { tambah, tercabutkah, bersihkan, jumlah: () => tercabut.size };