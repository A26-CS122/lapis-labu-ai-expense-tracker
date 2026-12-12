const fs = require('fs');
const path = require('path');
const waktu = require('../utils/waktu');

const FOLDER = path.join(__dirname, '..', '..', 'logs');
const BERKAS = path.join(FOLDER, 'auth.log');

const catat = (jenis, data) => {
    const baris = JSON.stringify({ waktu: new Date().toISOString(), jenis, ...data });
    fs.mkdir(FOLDER, { recursive: true }, (err) => {
        if (err) return console.error(err);
        fs.appendFile(BERKAS, baris + '\n', (err2) => {
            if (err2) console.error(err2);
        });
    });
};

const catatLogin = ({ email, ip, hasil, pesan }) =>
    catat('login', { email, ip, hasil, pesan, jam_wita: waktu.jamSekarang() });

const catatLogout = ({ idUser, email, ip }) => catat('logout', { id_user: idUser, email, ip });

module.exports = { catatLogin, catatLogout, BERKAS };