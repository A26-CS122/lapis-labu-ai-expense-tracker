// Suara notifikasi in-app.
//
// Batasan browser (jangan "diakali"): autoplay diblokir sebelum ada interaksi
// pengguna, dan Service Worker tidak bisa memutar audio sendiri. Jadi suara
// hanya berbunyi selama tab aplikasi terbuka; kalau tab ditutup, bunyi
// sepenuhnya bergantung pada suara notifikasi sistem (OS/browser) yang tidak
// bisa diganti dari sini.
import { useSyncExternalStore } from 'react'

const KUNCI = 'lapis.suara-notifikasi'
const SRC = '/sounds/notification.mp3' // universfield-new-notification-057 (Pixabay, bebas pakai)
const VOLUME = 0.6

const pendengar = new Set()
let aktif = baca()
let audio = null
let selesaiTerakhir = 0

function baca() {
    try {
        return localStorage.getItem(KUNCI) !== '0'
    } catch {
        return true
    }
}

function tulis(nilai) {
    aktif = nilai
    try {
        localStorage.setItem(KUNCI, nilai ? '1' : '0')
    } catch {
        // mode privat: pilihan hanya berlaku selama sesi
    }
    pendengar.forEach((f) => f())
}

// Dipanggil dari aksi pengguna (klik toggle/tombol) supaya kebijakan autoplay
// terpenuhi. Tidak memutar apa pun: hanya menyiapkan elemen audio, sebab
// memutar lalu mem-pause di sini akan membatalkan play() berikutnya
// (AbortError) sehingga suara tidak pernah terdengar.
export function siapkanSuara() {
    try {
        if (!audio) {
            audio = new Audio(SRC)
            audio.preload = 'auto'
        }
        audio.volume = VOLUME
    } catch {
        audio = null
    }
}

// Buka izin autoplay tanpa bunyi: main sekali dengan volume 0 lalu hentikan.
// Dipanggil dari interaksi pertama di halaman mana pun, supaya notifikasi
// berikutnya tidak diam karena kebijakan autoplay browser.
let terbuka = false
export function bukaKunciSuara() {
    if (terbuka) return
    try {
        if (!audio) audio = new Audio(SRC)
        audio.volume = 0
        const janji = audio.play()
        terbuka = true
        if (janji) {
            janji
                .then(() => {
                    audio.pause()
                    audio.currentTime = 0
                    audio.volume = VOLUME
                })
                .catch(() => {
                    terbuka = false
                })
        }
    } catch {
        audio = null
        terbuka = false
    }
}

export function putarSuaraNotifikasi() {
    if (!aktif) return
    const sekarang = Date.now()
    if (sekarang - selesaiTerakhir < 400) return // cegah suara bertumpuk
    selesaiTerakhir = sekarang
    siapkanSuara()
    if (!audio) return
    audio.currentTime = 0
    audio.play().catch(() => {
        // NotAllowedError: belum ada interaksi. Perangkat masih diam sampai
        // pengguna menyentuh halaman; suara berikutnya akan normal.
    })
}

export function useSuaraNotifikasi() {
    return useSyncExternalStore(
        (f) => {
            pendengar.add(f)
            return () => pendengar.delete(f)
        },
        () => aktif,
        () => true,
    )
}

// Tombol "Tes suara": bunyikan sekali walau toggle sedang mati.
export function tesSuara() {
    const simpan = aktif
    aktif = true
    selesaiTerakhir = 0
    putarSuaraNotifikasi()
    aktif = simpan
}

// Dipakai tombol "Tes suara": putar sekali tanpa dipotong jeda 400 ms.
export function putarSekali() {
    if (!audio) {
        try {
            audio = new Audio(SRC)
            audio.preload = 'auto'
        } catch {
            return
        }
    }
    audio.volume = VOLUME
    audio.currentTime = 0
    audio.play().catch(() => { })
}

export function setSuaraNotifikasi(nilai) {
    tulis(Boolean(nilai))
    if (nilai) {
        siapkanSuara()
        putarSekali()
    }
}