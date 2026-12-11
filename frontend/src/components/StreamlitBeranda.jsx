// ============================================================================
// StreamlitBeranda.jsx
// Menampilkan dashboard Streamlit (Beranda) di dalam aplikasi React.
//  - Tema OTOMATIS ikut React: membaca class "dark" di <html> (Tailwind dark mode).
//    Jadi cukup tulis <StreamlitBeranda />, tidak perlu kirim isDark.
//  - Tombol "Lihat Laporan" di Streamlit -> pindah ke menu Laporan React (tanpa reload)
//
// .env (React / Vite):
//   VITE_DASHBOARD_URL=http://localhost:8501
// ============================================================================
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const STREAMLIT_URL =
    import.meta.env.VITE_DASHBOARD_URL || import.meta.env.VITE_STREAMLIT_URL || "http://localhost:8501";
const STREAMLIT_ORIGIN = new URL(STREAMLIT_URL).origin;
const PATH_DIIZINKAN = ["/laporan"];

function htmlSedangDark() {
    if (typeof document === "undefined") return false;
    const html = document.documentElement;
    return html.classList.contains("dark") || html.dataset.theme === "dark";
}

export default function StreamlitBeranda({ isDark, className, onLoad, title = "Dashboard Lapis Labu" }) {
    const navigate = useNavigate();

    // Kalau prop isDark tidak dikirim, tema dibaca otomatis dari <html class="dark">
    const [darkOtomatis, setDarkOtomatis] = useState(htmlSedangDark);
    useEffect(() => {
        const html = document.documentElement;
        const observer = new MutationObserver(() => setDarkOtomatis(htmlSedangDark()));
        observer.observe(html, { attributes: true, attributeFilter: ["class", "data-theme"] });
        return () => observer.disconnect();
    }, []);
    const dark = typeof isDark === "boolean" ? isDark : darkOtomatis;

    // URL iframe berubah saat tema berubah -> Streamlit dimuat ulang dengan tema baru
    const src = useMemo(() => {
        const u = new URL(STREAMLIT_URL);
        u.searchParams.set("embed", "true");
        u.searchParams.set("theme", dark ? "dark" : "light");
        u.searchParams.set("embed_options", dark ? "dark_theme" : "light_theme");
        return u.toString();
    }, [dark]);

    // Terima perintah navigasi dari tombol "Lihat Laporan" di Streamlit
    useEffect(() => {
        const onMessage = (e) => {
            if (e.origin !== STREAMLIT_ORIGIN && e.origin !== "null") return;
            const data = e.data;
            if (!data || data.type !== "lapislabu:navigate") return;
            if (typeof data.path !== "string" || !PATH_DIIZINKAN.includes(data.path)) return;
            navigate(data.path);
        };
        window.addEventListener("message", onMessage);
        return () => window.removeEventListener("message", onMessage);
    }, [navigate]);

    return (
        <iframe
            key={src}
            src={src}
            title={title}
            onLoad={onLoad}
            className={className ?? "block w-full max-w-full overflow-hidden border-0 h-[clamp(480px,calc(100dvh-10rem),900px)]"}
            style={{ background: "transparent", colorScheme: dark ? "dark" : "light" }}
        />
    );
}