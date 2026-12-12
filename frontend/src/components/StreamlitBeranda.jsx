import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const STREAMLIT_URL =
    import.meta.env.VITE_DASHBOARD_URL ||
    import.meta.env.VITE_STREAMLIT_URL ||
    "http://localhost:8501";
const STREAMLIT_ORIGIN = new URL(STREAMLIT_URL).origin;
const PATH_DIIZINKAN = ["/laporan"];

function htmlSedangDark() {
    if (typeof document === "undefined") return false;
    const html = document.documentElement;
    return html.classList.contains("dark") || html.dataset.theme === "dark";
}

export default function StreamlitBeranda({
    isDark,
    className,
    style,
    onLoad,
    title = "Dashboard Lapis Labu",
}) {
    const navigate = useNavigate();

    const [darkOtomatis, setDarkOtomatis] = useState(htmlSedangDark);
    useEffect(() => {
        const html = document.documentElement;
        const observer = new MutationObserver(() => setDarkOtomatis(htmlSedangDark()));
        observer.observe(html, {
            attributes: true,
            attributeFilter: ["class", "data-theme"],
        });
        return () => observer.disconnect();
    }, []);
    const dark = typeof isDark === "boolean" ? isDark : darkOtomatis;

    const src = useMemo(() => {
        const u = new URL(STREAMLIT_URL);
        u.searchParams.set("embed", "true");
        u.searchParams.set("theme", dark ? "dark" : "light");
        u.searchParams.set("embed_options", dark ? "dark_theme" : "light_theme");
        return u.toString();
    }, [dark]);

    useEffect(() => {
        const onMessage = (e) => {
            if (e.origin !== STREAMLIT_ORIGIN && e.origin !== "null") return;
            const data = e.data;
            if (!data || data.type !== "lapislabu:navigate") return;
            if (typeof data.path !== "string" || !PATH_DIIZINKAN.includes(data.path)) {
                return;
            }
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
            scrolling="yes"
            onLoad={onLoad}
            className={
                className ??
                "block w-full max-w-full border-0 h-[3560px] sm:h-[2520px] lg:h-[1750px]"
            }
            style={{
                background: "transparent",
                colorScheme: dark ? "dark" : "light",
                ...style,
            }}
        />
    );
}