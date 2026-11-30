const { success, error } = require('../utils/response');
const notifikasi = require('../services/notification.service');

const getNotifications = async (req, res) => {
    try {
        const data = await notifikasi.daftarNotifikasi(req.user.id);
        return success(res, data, 'Notifikasi berhasil diambil');
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

// Menandai semua notifikasi yang sedang tampil, bukan hanya yang belum dibaca
const markAllRead = async (req, res) => {
    try {
        const data = await notifikasi.daftarNotifikasi(req.user.id);
        notifikasi.tandaiDibaca(req.user.id, data.items);
        return success(res, { dibaca: data.items.length }, 'Semua notifikasi ditandai sudah dibaca');
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

const updateSettings = async (req, res) => {
    try {
        const aktif = notifikasi.setPengingat(req.user.id, req.body.reminderEnabled);
        return success(res, { reminderEnabled: aktif }, 'Pengaturan pengingat disimpan');
    } catch (err) {
        console.error(err);
        return error(res, 'Terjadi kesalahan pada server', 500);
    }
};

module.exports = { getNotifications, markAllRead, updateSettings };
