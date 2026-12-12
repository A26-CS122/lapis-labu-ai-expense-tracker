import json
import os
import re
import ssl
import textwrap
import urllib.parse
import urllib.request
from datetime import datetime
import numpy as np
import pandas as pd
import plotly.graph_objects as go
import requests
import streamlit as st
import streamlit.components.v1 as components

# ==============================================================================
# 1. KONFIGURASI HALAMAN & STATE
# ==============================================================================
st.set_page_config(
    page_title="Beranda · Lapis Labu Samarinda",
    page_icon="🥧",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# Segarkan otomatis tiap 5 detik supaya data baru dari backend langsung terlihat.
AUTOREFRESH_MS = int(os.getenv("AUTOREFRESH_MS", "5000") or 0)
if AUTOREFRESH_MS > 0:
    from streamlit_autorefresh import st_autorefresh

    st_autorefresh(interval=AUTOREFRESH_MS, key="auto_refresh_beranda")

API_BASE_URL = os.getenv("API_BASE_URL", "http://127.0.0.1:8000/api/v1").rstrip("/")
DEFAULT_CLEAN_CSV = "dataset_bersih_UMKM_Lapis_Labu.csv"
LAPORAN_PAGE_URL = os.getenv("LAPORAN_PAGE_URL", "http://localhost:5173/laporan")
LAPORAN_PAGE_PATH = urllib.parse.urlparse(LAPORAN_PAGE_URL).path or "/laporan"
_pu = urllib.parse.urlparse(LAPORAN_PAGE_URL)
REACT_ORIGIN = f"{_pu.scheme}://{_pu.netloc}" if _pu.scheme and _pu.netloc else "*"

KATEGORI_STANDAR = ["Bahan Baku", "Kemasan", "Operasional", "Lainnya"]
KATEGORI_MAP = {
    "bahan baku": "Bahan Baku",
    "bahan_baku": "Bahan Baku",
    "kemasan": "Kemasan",
    "packaging": "Kemasan",
    "operasional": "Operasional",
    "lainnya": "Lainnya",
}

if "show_chart" not in st.session_state:
    st.session_state.show_chart = True
if "anomaly_page" not in st.session_state:
    st.session_state.anomaly_page = 1
if "anomaly_page_input" not in st.session_state:
    st.session_state.anomaly_page_input = "1"
if "active_nav" not in st.session_state:
    st.session_state.active_nav = "Beranda"
if "dark_mode" not in st.session_state:
    st.session_state.dark_mode = False
if "scan_nota_alert" not in st.session_state:
    st.session_state.scan_nota_alert = False
if "lap_mode" not in st.session_state:
    st.session_state.lap_mode = "Bulanan"
if "lap_kat" not in st.session_state:
    st.session_state.lap_kat = "Semua"
if "lap_page" not in st.session_state:
    st.session_state.lap_page = 1
if "go_laporan_url" not in st.session_state:
    st.session_state.go_laporan_url = False
if "go_laporan_nonce" not in st.session_state:
    st.session_state.go_laporan_nonce = 0

_tema_qp = str(st.query_params.get("theme", "")).strip().lower()
if _tema_qp in ("dark", "light"):
    st.session_state.dark_mode = _tema_qp == "dark"


def _sync_anom_page_input(val: int):
    st.session_state.anomaly_page = max(1, int(val))
    st.session_state.anomaly_page_input = str(st.session_state.anomaly_page)


def toggle_chart():
    st.session_state.show_chart = not st.session_state.show_chart


def toggle_theme():
    st.session_state.dark_mode = not st.session_state.dark_mode


def reset_page():
    _sync_anom_page_input(1)


def prev_page():
    _sync_anom_page_input(max(1, st.session_state.anomaly_page - 1))


def next_page():
    _sync_anom_page_input(st.session_state.anomaly_page + 1)


def on_anom_page_text_change():
    raw = str(st.session_state.get("anomaly_page_input", "")).strip()
    digits = re.sub(r"\D", "", raw)
    if digits:
        _sync_anom_page_input(int(digits))
    else:
        st.session_state.anomaly_page_input = str(st.session_state.anomaly_page)


def set_nav(menu_name: str):
    st.session_state.active_nav = menu_name
    st.session_state.scan_nota_alert = False


def buka_halaman_laporan():
    st.session_state.go_laporan_url = True
    st.session_state.go_laporan_nonce += 1


def set_lap_mode(mode_name: str):
    st.session_state.lap_mode = mode_name
    st.session_state.lap_page = 1


def set_lap_kat(kat_name: str):
    st.session_state.lap_kat = kat_name
    st.session_state.lap_page = 1


def reset_lap_filters():
    st.session_state.lap_mode = "Bulanan"
    st.session_state.lap_kat = "Semua"
    st.session_state.lap_page = 1
    st.session_state.lap_search = ""
    st.session_state.lap_bulan = "Semua Periode"


def prev_lap_page():
    st.session_state.lap_page = max(1, st.session_state.lap_page - 1)


def next_lap_page():
    st.session_state.lap_page += 1


# ==============================================================================
# 2. PALET WARNA (LATAR ORANYE/KREM HANGAT + CARD HOLDER PUTIH BERSIH)
# ==============================================================================
if st.session_state.dark_mode:
    P = {
        "app_bg": "#14110F",
        "sidebar_bg": "#1B1714",
        "card_bg": "#211C18",
        "filter_bg": "#2A231E",
        "subtle_bg": "#211C18",
        "border": "#3A3028",
        "divider": "#2E2620",
        "text": "#F9FAFB",
        "muted": "#A89F96",
        "accent": "#F97316",
        "accent_hover": "#EA580C",
        "accent_soft": "rgba(249, 115, 22, 0.16)",
        "alert_bg": "#2A1D12",
        "alert_border": "#7C2D12",
        "badge_bg": "#2E2822",
        "badge_text": "#E5E7EB",
        "peak_green": "#22C55E",
        "chart_grid": "#2E2620",
    }
else:
    P = {
        "app_bg": "#FBF5EE",
        "sidebar_bg": "#FFFFFF",
        "card_bg": "#FFFFFF",
        "filter_bg": "#FFFFFF",
        "subtle_bg": "#FFFFFF",
        "border": "#E5E7EB",
        "divider": "#F3F4F6",
        "text": "#111827",
        "muted": "#6B7280",
        "accent": "#F97316",
        "accent_hover": "#EA580C",
        "accent_soft": "#FFF7ED",
        "alert_bg": "#FFF7ED",
        "alert_border": "#FED7AA",
        "badge_bg": "#F3F4F6",
        "badge_text": "#374151",
        "peak_green": "#15803D",
        "chart_grid": "#F3F4F6",
    }

card_border_col = "#3A3028" if st.session_state.dark_mode else "#EAE6DF"
card_shadow = "0 2px 8px rgba(17, 24, 39, 0.04)" if not st.session_state.dark_mode else "0 2px 8px rgba(0, 0, 0, 0.25)"

st.markdown(
    f"""
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

        html, body, [data-testid="stAppViewContainer"] {{
            background-color: {P['app_bg']} !important;
            color: {P['text']} !important;
            font-family: 'Inter', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif !important;
            font-variant-numeric: tabular-nums lining-nums;
            overflow-x: hidden;
            -webkit-text-size-adjust: 100%;
        }}
        [data-testid="stHeader"],
        [data-testid="stToolbar"],
        [data-testid="stDecoration"],
        [data-testid="stStatusWidget"],
        [data-testid="stStatus"],
        [data-testid="stAppRunningState"],
        [class*="StatusWidget"],
        #MainMenu {{
            display: none !important;
            visibility: hidden !important;
            height: 0 !important;
        }}
        [data-testid="stHeadingActionElements"],
        .stMarkdown a.anchor-link,
        h1 a, h2 a, h3 a {{
            display: none !important;
        }}
        [data-testid="stSidebar"],
        [data-testid="collapsedControl"],
        [data-testid="stSidebarCollapsedControl"],
        button[aria-label="Open sidebar"],
        button[aria-label="Close sidebar"] {{
            display: none !important;
        }}
        .block-container {{
            padding: 1rem 2rem 2.5rem 2rem !important;
            max-width: 1280px !important;
        }}

        p, h1, h2, h3, h4, h5, h6, label, span {{
            font-family: 'Inter', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }}

        /* Tombol aksi utama oranye solid (#F97316) di seluruh halaman */
        div[data-testid="stButton"] button[kind="primary"],
        .st-key-header_to_laporan button,
        .st-key-header_to_beranda button,
        .st-key-track_to_laporan button {{
            background-color: {P['accent']} !important;
            color: #FFFFFF !important;
            border: 1px solid {P['accent']} !important;
            border-radius: 8px !important;
            font-weight: 600 !important;
            font-size: 0.84rem !important;
            box-shadow: 0 1px 3px rgba(249, 115, 22, 0.25) !important;
            cursor: pointer !important;
            transition: all 0.18s ease !important;
            white-space: nowrap !important;
        }}
        div[data-testid="stButton"] button[kind="primary"]:hover,
        .st-key-header_to_laporan button:hover,
        .st-key-header_to_beranda button:hover,
        .st-key-track_to_laporan button:hover {{
            background-color: {P['accent_hover']} !important;
            border-color: {P['accent_hover']} !important;
            color: #FFFFFF !important;
        }}

        /* Paksa isi tombol "Lihat Laporan →" selalu di tengah horizontal & vertikal */
        [data-testid="stMain"] .st-key-track_to_laporan button {{
            width: 100% !important;
            min-height: 42px !important;
            padding: 0.45rem 1rem !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            text-align: center !important;
        }}
        [data-testid="stMain"] .st-key-track_to_laporan button > div,
        [data-testid="stMain"] .st-key-track_to_laporan button > div > p,
        [data-testid="stMain"] .st-key-track_to_laporan button p {{
            width: 100% !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            text-align: center !important;
            margin: 0 !important;
            padding: 0 !important;
        }}

        /* Card holder putih bersih */
        .st-key-card_analitik,
        .st-key-card_anomali,
        .st-key-card_track_record,
        .st-key-card_laporan_list,
        .st-key-card_laporan_kategori,
        .st-key-card_other_page {{
            background-color: {P['card_bg']} !important;
            border: 1px solid {card_border_col} !important;
            border-radius: 14px !important;
            box-shadow: {card_shadow} !important;
            padding: 1.15rem 1.35rem !important;
        }}
        .st-key-card_analitik > div[data-testid="stVerticalBlockBorderWrapper"],
        .st-key-card_anomali > div[data-testid="stVerticalBlockBorderWrapper"],
        .st-key-card_track_record > div[data-testid="stVerticalBlockBorderWrapper"],
        .st-key-card_laporan_list > div[data-testid="stVerticalBlockBorderWrapper"],
        .st-key-card_laporan_kategori > div[data-testid="stVerticalBlockBorderWrapper"],
        .st-key-card_other_page > div[data-testid="stVerticalBlockBorderWrapper"],
        .st-key-card_analitik [data-testid="stVerticalBlock"],
        .st-key-card_anomali [data-testid="stVerticalBlock"],
        .st-key-card_track_record [data-testid="stVerticalBlock"],
        .st-key-card_laporan_list [data-testid="stVerticalBlock"],
        .st-key-card_laporan_kategori [data-testid="stVerticalBlock"],
        .st-key-card_other_page [data-testid="stVerticalBlock"] {{
            background-color: transparent !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
        }}

        /* Jarak aman antar subjudul dan dropdown / filter */
        .st-key-card_analitik p,
        .st-key-card_anomali .ll-card-sub,
        .st-key-card_track_record .ll-card-sub {{
            line-height: 1.4 !important;
            margin-bottom: 6px !important;
        }}
        div[data-testid="stSelectbox"] {{
            margin-top: 0 !important;
            margin-bottom: 6px !important;
        }}

        /* Input pencarian halaman Laporan */
        div[data-testid="stTextInput"] input {{
            background-color: {P['filter_bg']} !important;
            color: {P['text']} !important;
            border: 1px solid {P['border']} !important;
            border-radius: 10px !important;
            font-size: 0.84rem !important;
            padding: 0.5rem 0.85rem !important;
        }}
        div[data-testid="stTextInput"] input:focus {{
            border-color: {P['accent']} !important;
            box-shadow: 0 0 0 1px {P['accent']} !important;
        }}

        /* Input nomor halaman pagination */
        .st-key-anomaly_page_input {{
            margin-bottom: 0 !important;
        }}
        .st-key-anomaly_page_input div[data-testid="stTextInput"] input {{
            text-align: center !important;
            padding: 0 0.35rem !important;
            min-height: 38px !important;
            height: 38px !important;
            line-height: 1.2 !important;
            border-radius: 7px !important;
            font-size: 0.82rem !important;
            font-weight: 600 !important;
        }}

        .st-key-prev_anom button,
        .st-key-next_anom button {{
            min-height: 40px !important;
            height: 40px !important;
            padding: 0.35rem 0.6rem !important;
            white-space: nowrap !important;
            font-size: 0.78rem !important;
        }}

        .st-key-lap_reset_btn button {{
            background-color: {'#2A1D12' if st.session_state.dark_mode else '#FFF7ED'} !important;
            color: {P['accent']} !important;
            border: 1px solid {'#7C2D12' if st.session_state.dark_mode else '#FED7AA'} !important;
            border-radius: 999px !important;
            font-weight: 600 !important;
        }}
        .st-key-lap_mode_Harian button,
        .st-key-lap_mode_Mingguan button,
        .st-key-lap_mode_Bulanan button,
        .st-key-lap_kat_Semua button,
        .st-key-lap_kat_Bahan_Baku button,
        .st-key-lap_kat_Kemasan button,
        .st-key-lap_kat_Operasional button,
        .st-key-lap_kat_Lainnya button {{
            border-radius: 999px !important;
            font-size: 0.8125rem !important;
            padding: 0.36rem 0.95rem !important;
            white-space: nowrap !important;
        }}

        div[data-testid="stHorizontalBlock"] {{
            gap: 1rem !important;
        }}

        [data-testid="stMain"] div[data-testid="stButton"] button:not([kind="primary"]) {{
            background-color: {P['filter_bg']} !important;
            color: {P['text']} !important;
            border: 1px solid {P['border']} !important;
            border-radius: 8px !important;
            font-size: 0.8125rem !important;
            font-weight: 500 !important;
            padding: 0.42rem 0.85rem !important;
            cursor: pointer !important;
            transition: all 0.18s ease !important;
        }}
        [data-testid="stMain"] div[data-testid="stButton"] button:not([kind="primary"]):hover:not(:disabled) {{
            border-color: {P['accent']} !important;
            color: {P['accent']} !important;
            background-color: {P['accent_soft']} !important;
        }}
        [data-testid="stMain"] div[data-testid="stButton"] button:disabled {{
            opacity: 0.48 !important;
            cursor: not-allowed !important;
        }}

        /* Tombol toggle detail grafik */
        [data-testid="stMain"] .st-key-btn_chart_top button {{
            background-color: {P['filter_bg']} !important;
            color: {P['text']} !important;
            border: 1px solid {P['border']} !important;
            border-radius: 8px !important;
            font-size: 0.8125rem !important;
            font-weight: 500 !important;
            min-height: 40px !important;
            padding: 0.45rem 0.85rem !important;
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 0.5rem !important;
            text-align: left !important;
            box-shadow: 0 1px 2px rgba(17, 24, 39, 0.03) !important;
            cursor: pointer !important;
        }}
        [data-testid="stMain"] .st-key-btn_chart_top button::after {{
            content: "";
            width: 15px;
            height: 15px;
            flex-shrink: 0;
            background-color: {P['text']};
            -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
            mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
            -webkit-mask-repeat: no-repeat;
            mask-repeat: no-repeat;
            -webkit-mask-position: center;
            mask-position: center;
            -webkit-mask-size: contain;
            mask-size: contain;
            transform: {'rotate(180deg)' if st.session_state.show_chart else 'rotate(0deg)'};
            transition: transform 0.18s ease, background-color 0.18s ease;
        }}
        [data-testid="stMain"] .st-key-btn_chart_top button:hover {{
            border-color: {P['accent']} !important;
            color: {P['accent']} !important;
            background-color: {P['accent_soft']} !important;
        }}
        [data-testid="stMain"] .st-key-btn_chart_top button:hover::after {{
            background-color: {P['accent']};
        }}

        /* Kotak REKOMENDASI mode Regresi Linear */
        .st-key-card_rekomendasi {{
            background-color: {'#132A20' if st.session_state.dark_mode else '#ECFDF5'} !important;
            border: 1px solid {'#1F4D3A' if st.session_state.dark_mode else '#D1FAE5'} !important;
            border-radius: 12px !important;
            padding: 1.15rem 1.25rem !important;
            box-shadow: none !important;
        }}
        .st-key-card_rekomendasi > div[data-testid="stVerticalBlockBorderWrapper"],
        .st-key-card_rekomendasi [data-testid="stVerticalBlock"] {{
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            background-color: transparent !important;
        }}

        /* Selectbox & ellipsis agar teks panjang tidak terpotong kasar */
        div[data-testid="stSelectbox"],
        div[data-testid="stSelectbox"] *,
        .stSelectbox,
        .stSelectbox *,
        [data-baseweb="select"],
        [data-baseweb="select"] *,
        [data-baseweb="popover"],
        [data-baseweb="popover"] *,
        ul[role="listbox"],
        ul[role="listbox"] * {{
            cursor: pointer !important;
        }}
        div[data-testid="stSelectbox"] [data-baseweb="select"],
        div[data-testid="stSelectbox"] [data-baseweb="select"] > div,
        div[data-testid="stSelectbox"] [data-baseweb="select"] > div:first-child {{
            background-color: {P['filter_bg']} !important;
            color: {P['text']} !important;
            border: 1px solid {P['border']} !important;
            border-radius: 10px !important;
            font-size: 0.82rem !important;
            min-height: 40px !important;
            box-shadow: 0 1px 2px rgba(17, 24, 39, 0.03) !important;
            transition: border-color 0.18s ease, box-shadow 0.18s ease !important;
        }}
        div[data-testid="stSelectbox"] [data-baseweb="select"] > div:first-child > div:first-child {{
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            white-space: nowrap !important;
            min-width: 0 !important;
        }}
        div[data-testid="stSelectbox"] [data-baseweb="select"] > div:first-child div,
        div[data-testid="stSelectbox"] [data-baseweb="select"] span,
        div[data-testid="stSelectbox"] [data-baseweb="select"] input,
        div[data-testid="stSelectbox"] [data-baseweb="select"] svg {{
            background-color: transparent !important;
            border: none !important;
            color: {P['text']} !important;
            fill: {P['text']} !important;
        }}
        div[data-testid="stSelectbox"]:hover [data-baseweb="select"] > div:first-child {{
            border-color: {P['accent']} !important;
        }}
        [data-baseweb="popover"] > div,
        [data-baseweb="menu"],
        ul[role="listbox"] {{
            background-color: {P['filter_bg']} !important;
            color: {P['text']} !important;
            border: 1px solid {P['border']} !important;
            border-radius: 10px !important;
        }}
        ul[role="listbox"] li[role="option"],
        ul[role="listbox"] li[role="option"] * {{
            background-color: {P['filter_bg']} !important;
            color: {P['text']} !important;
        }}
        ul[role="listbox"] li[role="option"]:hover,
        ul[role="listbox"] li[role="option"]:hover *,
        ul[role="listbox"] li[role="option"][aria-selected="true"],
        ul[role="listbox"] li[role="option"][aria-selected="true"] * {{
            background-color: {P['accent_soft']} !important;
            color: {P['accent']} !important;
        }}

        .ll-alert {{
            background-color: {P['alert_bg']};
            border: 1px solid {P['alert_border']};
            border-radius: 12px;
            padding: 0.9rem 1.15rem;
            display: flex;
            align-items: flex-start;
            gap: 0.8rem;
            margin-bottom: 1.15rem;
        }}
        .ll-alert-badge {{
            width: 30px;
            height: 30px;
            border-radius: 8px;
            background-color: {P['accent']};
            color: #FFFFFF;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 0.875rem;
            flex-shrink: 0;
            margin-top: 1px;
        }}

        .ll-kpi-4 {{
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 1rem;
            margin-bottom: 1rem;
        }}
        .ll-kpi-3 {{
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 1rem;
            margin-bottom: 0.95rem;
        }}
        .ll-kpi-box {{
            background-color: {P['card_bg']};
            border: 1px solid {card_border_col};
            border-bottom: 3px solid {P['accent']};
            border-radius: 14px;
            padding: 1.15rem 1.3rem;
            box-shadow: {card_shadow};
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            min-height: 112px;
            min-width: 0;
        }}
        .ll-kpi-title {{
            font-size: 0.8125rem;
            color: {P['muted']};
            font-weight: 500;
            display: flex;
            align-items: center;
        }}
        .ll-kpi-num {{
            font-size: 1.5rem;
            font-weight: 700;
            color: {P['text']};
            letter-spacing: -0.025em;
            margin: 0.25rem 0 0.15rem 0;
            overflow-wrap: anywhere;
        }}
        .ll-kpi-sub {{
            font-size: 0.75rem;
            color: {P['muted']};
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }}

        .ll-spark-4 {{
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 1rem;
            margin-bottom: 1.2rem;
        }}
        .ll-spark-box {{
            background-color: {P['card_bg']};
            border: 1px solid {card_border_col};
            border-radius: 14px;
            padding-top: 1rem;
            box-shadow: {card_shadow};
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            overflow: hidden;
            min-height: 132px;
            min-width: 0;
        }}

        .ll-card-list {{
            min-height: 332px;
            box-sizing: border-box;
            flex: 1 1 auto;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            margin: 0.5rem 0 0.75rem 0;
        }}
        .ll-card-hdr {{
            min-height: 48px;
            display: flex;
            flex-direction: column;
            justify-content: center;
        }}

        .ll-anom-row {{
            flex: 1 1 0;
            min-height: 76px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 0.75rem;
            padding: 0.55rem 0;
            border-bottom: 1px solid {P['divider']};
        }}
        .ll-anom-row:last-child {{
            border-bottom: none;
        }}
        .ll-anom-icon {{
            width: 28px;
            height: 28px;
            border-radius: 8px;
            background-color: #FEF2F2;
            border: 1px solid #FECACA;
            color: #DC2626;
            font-size: 0.82rem;
            font-weight: 700;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            margin-top: 2px;
        }}

        .ll-tx-row {{
            flex: 1 1 0;
            min-height: 60px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 0.75rem;
            padding: 0.48rem 0;
            border-bottom: 1px solid {P['divider']};
        }}
        .ll-tx-row:last-child {{
            border-bottom: none;
        }}
        .ll-qty-badge {{
            background-color: {P['badge_bg']};
            color: {P['badge_text']};
            font-size: 0.75rem;
            font-weight: 600;
            padding: 0.22rem 0.65rem;
            border-radius: 999px;
            white-space: nowrap;
        }}

        .ll-summary-box {{
            background-color: {P['card_bg']};
            border: 1px solid {P['border']};
            border-radius: 8px;
            padding: 0.8rem 1.05rem;
            font-size: 0.84rem;
            color: {P['text']};
        }}

        .ll-comp-row {{
            background-color: {'#2A231E' if st.session_state.dark_mode else '#F9FAFB'};
            border: 1px solid {P['divider']};
            border-radius: 10px;
            padding: 0.72rem 0.95rem;
            margin-bottom: 0.55rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 0.75rem;
        }}
        .ll-comp-row:last-child {{
            margin-bottom: 0;
        }}

        .ll-ana-meta {{
            text-align: right;
            font-size: 0.8125rem;
            color: {P['muted']};
        }}
        .ll-pg-info {{
            font-size: 0.8rem;
            color: {P['muted']};
        }}
    </style>
    """,
    unsafe_allow_html=True,
)


# ------------------------------------------------------------------------------
# 2b. LAPISAN RESPONSIF (iPad/TABLET <= 1024px & MOBILE <= 640px)
# ------------------------------------------------------------------------------
_HB = '[data-testid="stHorizontalBlock"]'
_COL = '[data-testid="stColumn"]'


def _row(key: str) -> str:
    return f".st-key-{key} {_HB}"


def _col(key: str, n: int = 0) -> str:
    base = f".st-key-{key} {_HB} > {_COL}"
    return f"{base}:nth-child({n})" if n else base


_FULL = "flex:1 1 100% !important;width:100% !important;min-width:100% !important;max-width:100% !important;"
_HALF = "flex:1 1 calc(50% - 0.5rem) !important;width:calc(50% - 0.5rem) !important;min-width:0 !important;max-width:none !important;"
_THIRD = "flex:1 1 calc(33.333% - 0.4rem) !important;width:calc(33.333% - 0.4rem) !important;min-width:0 !important;max-width:none !important;"
_FLEX = "flex:1 1 0 !important;width:auto !important;min-width:0 !important;max-width:none !important;"
_HIDE = "display:none !important;"
_WRAP = "flex-wrap:wrap !important;"
_NOWRAP = "flex-wrap:nowrap !important;"

st.markdown(
    f"""
    <style>
        /* ======================= iPad / TABLET ( <= 1024px ) ======================= */
        @media (max-width: 1024px) {{
            .block-container {{
                padding: 0.85rem 1.15rem 3.5rem 1.15rem !important;
                max-width: 100% !important;
            }}

            .st-key-card_analitik [data-testid="stMarkdownContainer"],
            .st-key-card_anomali [data-testid="stMarkdownContainer"],
            .st-key-card_track_record [data-testid="stMarkdownContainer"] {{
                margin-bottom: 8px !important;
            }}
            .st-key-card_analitik div[data-testid="stSelectbox"],
            .st-key-card_anomali div[data-testid="stSelectbox"] {{
                margin-top: 2px !important;
                margin-bottom: 8px !important;
            }}

            .ll-kpi-4, .ll-spark-4 {{
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 0.85rem;
            }}
            .ll-kpi-3 {{
                gap: 0.85rem;
            }}
            .ll-kpi-num {{
                font-size: 1.32rem;
            }}

            {_row('ana_hdr_row')} {{ {_WRAP} row-gap: 0.5rem !important; column-gap: 0.75rem !important; }}
            {_col('ana_hdr_row', 1)} {{ {_FULL} }}
            {_col('ana_hdr_row', 2)} {{ flex: 1 1 calc(58% - 0.4rem) !important; width: auto !important; min-width: 0 !important; max-width: none !important; }}
            {_col('ana_hdr_row', 3)} {{ flex: 1 1 calc(42% - 0.4rem) !important; width: auto !important; min-width: 0 !important; max-width: none !important; }}

            {_row('ana_filter_row')} {{ {_WRAP} row-gap: 0.45rem !important; column-gap: 0.65rem !important; }}
            {_col('ana_filter_row', 1)}, {_col('ana_filter_row', 2)} {{ {_HALF} }}
            {_col('ana_filter_row', 3)} {{ {_FULL} margin-top: 2px !important; }}
            .ll-ana-meta {{
                text-align: left;
                line-height: 1.4;
            }}

            {_HB}:has(> {_COL} .st-key-card_anomali) {{ {_WRAP} row-gap: 1rem !important; }}
            {_COL}:has(.st-key-card_anomali),
            {_COL}:has(.st-key-card_track_record) {{ {_FULL} }}

            {_col('lap_top_row', 4)} {{ {_HIDE} }}
            {_col('lap_kat_row', 6)} {{ {_HIDE} }}
            {_col('lap_pg_row', 2)} {{ {_HIDE} }}

            [data-testid="stMain"] div[data-testid="stButton"] button,
            [data-testid="stMain"] div[data-testid="stDownloadButton"] button {{
                min-height: 40px !important;
            }}

            div[data-testid="stTextInput"] input,
            .st-key-anomaly_page_input div[data-testid="stTextInput"] input,
            [data-baseweb="select"] input {{
                font-size: 16px !important;
            }}
        }}

        /* ======================= Tablet portrait ( <= 900px ) ======================= */
        @media (max-width: 900px) {{
            {_row('ana_row_tren')}, {_row('ana_row_komp')}, {_row('ana_row_reg')} {{ {_WRAP} row-gap: 0.85rem !important; }}
            {_col('ana_row_tren')}, {_col('ana_row_komp')}, {_col('ana_row_reg')} {{ {_FULL} }}
        }}

        /* ======================= MOBILE ( <= 640px ) ======================= */
        @media (max-width: 640px) {{
            .block-container {{
                padding: 0.45rem 0.5rem 5.5rem 0.5rem !important;
            }}

            /* Rapatkan spasi vertikal di dalam card_analitik agar tidak terlalu berjarak */
            .st-key-card_analitik [data-testid="stVerticalBlock"],
            .st-key-card_analitik [data-testid="stElementContainer"] {{
                margin-bottom: 0 !important;
            }}
            .st-key-card_analitik div[data-testid="stSelectbox"] {{
                margin-top: 0 !important;
                margin-bottom: 4px !important;
            }}
            .st-key-card_analitik hr {{
                margin: 6px 0 !important;
            }}

            /* Urutan di card_analitik: filter jenis analisis -> Sembunyikan Detail Grafik -> Tahun Ini & Kategori */
            .st-key-card_analitik [data-testid="stVerticalBlock"] {{
                display: flex !important;
                flex-direction: column !important;
            }}
            .st-key-ana_hdr_row {{
                order: 1 !important;
                width: 100% !important;
            }}
            .st-key-card_analitik hr {{
                order: 2 !important;
                width: 100% !important;
            }}
            .st-key-ana_filter_row {{
                order: 3 !important;
                width: 100% !important;
            }}
            {_row('ana_hdr_row')} {{
                display: flex !important;
                flex-wrap: wrap !important;
                gap: 0.45rem !important;
            }}
            {_col('ana_hdr_row', 1)} {{
                order: 1 !important;
                {_FULL}
            }}
            {_col('ana_hdr_row', 2)} {{
                order: 2 !important;
                {_FULL}
            }}
            {_col('ana_hdr_row', 3)} {{
                order: 3 !important;
                {_FULL}
            }}
            {_row('ana_filter_row')} {{
                display: flex !important;
                flex-wrap: wrap !important;
                gap: 0.45rem !important;
            }}
            {_col('ana_filter_row', 1)},
            {_col('ana_filter_row', 2)} {{
                {_FULL}
            }}
            {_col('ana_filter_row', 3)} {{
                {_FULL}
                margin-top: 2px !important;
            }}
            .st-key-btn_chart_top,
            .st-key-btn_chart_top button,
            .st-key-periode_opt,
            .st-key-periode_opt > div,
            .st-key-kategori_opt,
            .st-key-kategori_opt > div {{
                width: 100% !important;
                max-width: 100% !important;
            }}

            /* Card holder lebih bersih & pas di lebar layar HP */
            .st-key-card_analitik,
            .st-key-card_anomali,
            .st-key-card_track_record,
            .st-key-card_laporan_list,
            .st-key-card_laporan_kategori,
            .st-key-card_other_page {{
                padding: 0.85rem 0.85rem !important;
                border-radius: 12px !important;
            }}
            .st-key-card_rekomendasi {{
                padding: 0.9rem 0.95rem !important;
            }}

            /* Selectbox di mobile: ukuran font pas agar teks terbaca jelas */
            div[data-testid="stSelectbox"] [data-baseweb="select"] > div:first-child {{
                font-size: 0.8rem !important;
                min-height: 40px !important;
                padding-right: 0.25rem !important;
            }}

            /* Alert inflasi */
            .ll-alert {{
                padding: 0.75rem 0.85rem;
                gap: 0.6rem;
                border-radius: 10px;
                margin-bottom: 0.85rem;
            }}
            .ll-alert > div:last-child {{
                font-size: 0.8rem !important;
                line-height: 1.5 !important;
            }}
            .ll-alert-badge {{
                width: 26px;
                height: 26px;
                font-size: 0.8rem;
            }}

            /* KPI 2 kolom kompak */
            .ll-kpi-4, .ll-spark-4 {{
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 0.55rem;
                margin-bottom: 0.85rem;
            }}
            .ll-kpi-3 {{
                grid-template-columns: minmax(0, 1fr);
                gap: 0.55rem;
            }}
            .ll-kpi-box {{
                padding: 0.78rem 0.82rem;
                min-height: 92px;
                border-radius: 12px;
            }}
            .ll-kpi-title {{
                font-size: 0.74rem;
            }}
            .ll-kpi-num {{
                font-size: 1.04rem;
                letter-spacing: -0.01em;
            }}
            .ll-kpi-sub {{
                font-size: 0.68rem;
            }}

            /* Sparkline kompak */
            .ll-spark-box {{
                min-height: 112px;
                padding-top: 0.72rem;
                border-radius: 12px;
            }}
            .ll-spark-box > div {{
                padding-left: 0.75rem !important;
                padding-right: 0.75rem !important;
            }}
            .ll-spark-box > div:first-child {{
                font-size: 0.74rem !important;
            }}
            .ll-spark-box > div:nth-child(2) > span:first-child {{
                font-size: 1rem !important;
            }}
            .ll-spark-box > div:nth-child(2) > span:last-child {{
                font-size: 0.66rem !important;
                padding: 2px 6px !important;
            }}

            /* Header Analitik */
            .st-key-card_analitik h3 {{
                font-size: 1rem !important;
            }}
            .ll-ana-meta {{
                font-size: 0.75rem;
                line-height: 1.35;
            }}

            /* Komposisi kategori */
            .ll-comp-row {{
                padding: 0.65rem 0.75rem;
                gap: 0.45rem;
            }}
            .ll-comp-row span,
            .ll-comp-row > div:last-child {{
                font-size: 0.78rem !important;
            }}

            /* Card Anomali & Track Record */
            .st-key-card_anomali h3.ll-card-title,
            .st-key-card_track_record h3.ll-card-title {{
                font-size: 1rem !important;
            }}
            {_row('hdr_anom')} {{ {_WRAP} row-gap: 0.55rem !important; }}
            {_col('hdr_anom')} {{ {_FULL} }}
            .ll-anom-row, .ll-tx-row {{
                gap: 0.5rem;
            }}
            .ll-qty-badge {{
                font-size: 0.7rem;
                padding: 0.2rem 0.55rem;
            }}

            /* Pagination anomali: hanya tanda panah kiri & kanan di mobile */
            {_row('foot_anom')} {{ {_NOWRAP} gap: 0.45rem !important; justify-content: center !important; }}
            {_col('foot_anom', 1)}, {_col('foot_anom', 4)} {{ flex: 0 0 46px !important; width: 46px !important; min-width: 46px !important; max-width: 46px !important; }}
            {_col('foot_anom', 2)} {{ flex: 0 0 60px !important; width: 60px !important; min-width: 60px !important; max-width: 60px !important; }}
            {_col('foot_anom', 3)} {{ flex: 0 0 auto !important; width: auto !important; min-width: 0 !important; max-width: none !important; }}
            .st-key-prev_anom button,
            .st-key-next_anom button {{
                padding: 0 !important;
                font-size: 1.15rem !important;
                line-height: 1 !important;
                font-weight: 600 !important;
            }}

            /* Footer Track Record */
            {_row('foot_track')} {{ {_WRAP} row-gap: 0.5rem !important; }}
            {_col('foot_track')} {{ {_FULL} }}

            /* Laporan */
            {_row('lap_top_row')} {{ {_WRAP} gap: 0.5rem !important; }}
            {_col('lap_top_row', 1)}, {_col('lap_top_row', 2)}, {_col('lap_top_row', 3)} {{ {_THIRD} }}
            {_col('lap_top_row', 5)}, {_col('lap_top_row', 6)} {{ {_HALF} }}

            {_row('lap_kat_row')} {{ {_WRAP} gap: 0.5rem !important; }}
            {_col('lap_kat_row', 1)}, {_col('lap_kat_row', 2)}, {_col('lap_kat_row', 3)},
            {_col('lap_kat_row', 4)}, {_col('lap_kat_row', 5)}, {_col('lap_kat_row', 7)} {{ {_THIRD} }}
            .st-key-lap_mode_Harian button,
            .st-key-lap_mode_Mingguan button,
            .st-key-lap_mode_Bulanan button,
            .st-key-lap_kat_Semua button,
            .st-key-lap_kat_Bahan_Baku button,
            .st-key-lap_kat_Kemasan button,
            .st-key-lap_kat_Operasional button,
            .st-key-lap_kat_Lainnya button,
            .st-key-lap_reset_btn button {{
                font-size: 0.76rem !important;
                padding: 0.3rem 0.45rem !important;
            }}

            {_row('lap_pg_row')} {{ {_WRAP} gap: 0.5rem !important; }}
            {_col('lap_pg_row', 1)} {{ {_FULL} }}
            {_col('lap_pg_row', 3)}, {_col('lap_pg_row', 5)} {{ {_FLEX} }}
            {_col('lap_pg_row', 4)} {{ flex: 0 0 64px !important; width: 64px !important; min-width: 64px !important; max-width: 64px !important; }}
            .ll-pg-info {{
                text-align: center;
                font-size: 0.76rem;
            }}
        }}

        /* ======================= HP kecil ( <= 400px ) ======================= */
        @media (max-width: 400px) {{
            .ll-kpi-4, .ll-spark-4 {{
                grid-template-columns: minmax(0, 1fr);
            }}
            .ll-kpi-num {{
                font-size: 1.2rem;
            }}
            .ll-spark-box > div:nth-child(2) > span:first-child {{
                font-size: 1.15rem !important;
            }}
        }}
    </style>
    """,
    unsafe_allow_html=True,
)

if st.session_state.go_laporan_url:
    st.session_state.go_laporan_url = False
    safe_url = json.dumps(LAPORAN_PAGE_URL)
    safe_path = json.dumps(LAPORAN_PAGE_PATH)
    safe_origin = json.dumps(REACT_ORIGIN)
    nonce = st.session_state.go_laporan_nonce
    components.html(
        f"""
        <script>
            (function() {{
                const target = {safe_url};
                const path = {safe_path};
                const origin = {safe_origin};
                const pesan = {{ type: "lapislabu:navigate", path: path }};
                let terkirim = false;
                try {{
                    if (window.top && window.top !== window.parent) {{
                        // origin bisa beda dari konfigurasi (vite pindah port), path sudah di-whitelist FE
                        window.top.postMessage(pesan, "*");
                        terkirim = true;
                    }}
                }} catch (e) {{}}
                if (!terkirim) {{
                    try {{ window.top.location.href = target; }}
                    catch (e) {{ window.open(target, "_blank"); }}
                }}
            }})();
        </script>
        """,
        height=0,
    )


# ==============================================================================
# 3. FUNGSI CLEANING DATA (COLAB EDA STANDARD)
# ==============================================================================
def rupiah(val):
    if val is None or (isinstance(val, float) and pd.isna(val)):
        return "-"
    try:
        return f"Rp{float(val):,.0f}".replace(",", ".")
    except (TypeError, ValueError):
        return "-"


def format_qty(val) -> str:
    try:
        q = float(val)
    except (TypeError, ValueError):
        return "1 barang"
    if pd.isna(q) or q <= 0:
        return "1 barang"
    if abs(q - round(q)) < 1e-6:
        return f"{int(round(q))} barang"
    q_str = f"{q:.2f}".rstrip("0").rstrip(".").replace(".", ",")
    return f"{q_str} barang"


def singkat_rp(val: float) -> str:
    abs_v = abs(float(val or 0.0))
    neg = "-" if float(val or 0.0) < 0 else ""
    if abs_v >= 1_000_000:
        jt = f"{abs_v / 1_000_000:.2f}".rstrip("0").rstrip(".").replace(".", ",")
        return f"{neg}Rp{jt}jt"
    if abs_v >= 1_000:
        rb = f"{abs_v / 1_000:.0f}"
        return f"{neg}Rp{rb}rb"
    return f"{neg}Rp{int(round(abs_v))}"


def singkat_axis_rp(val: float) -> str:
    abs_v = abs(float(val or 0.0))
    neg = "-" if float(val or 0.0) < 0 else ""
    if abs_v >= 1_000_000:
        jt = f"{abs_v / 1_000_000:.2f}".rstrip("0").rstrip(".").replace(".", ",")
        return f"{neg}{jt}jt"
    if abs_v >= 1_000:
        rb = f"{abs_v / 1_000:.1f}".rstrip("0").rstrip(".").replace(".", ",")
        return f"{neg}{rb}rb"
    return f"{neg}{int(round(abs_v))}"


BULAN_INDO = {
    1: "Januari",
    2: "Februari",
    3: "Maret",
    4: "April",
    5: "Mei",
    6: "Juni",
    7: "Juli",
    8: "Agustus",
    9: "September",
    10: "Oktober",
    11: "November",
    12: "Desember",
}


def format_tgl_indo(val) -> str:
    dt = pd.to_datetime(val, errors="coerce")
    if pd.isna(dt):
        return str(val or "-")
    return f"{dt.day:02d} {BULAN_INDO[dt.month]} {dt.year}"


def parse_angka(val) -> float:
    if isinstance(val, (pd.Series, pd.DataFrame, list, tuple, dict)):
        if isinstance(val, pd.Series):
            val = val.iloc[0] if len(val) > 0 else 0.0
        elif isinstance(val, pd.DataFrame):
            val = val.iloc[0, 0] if not val.empty else 0.0
        else:
            return 0.0
    if val is None or (isinstance(val, float) and pd.isna(val)):
        return 0.0
    if isinstance(val, (int, float, np.number)):
        fval = float(val)
        return 0.0 if (np.isnan(fval) or np.isinf(fval)) else fval
    teks = re.sub(r"[^\d,.\-]", "", str(val).strip())
    if not teks:
        return 0.0
    if "," in teks and "." in teks:
        teks = teks.replace(".", "").replace(",", ".")
    elif "." in teks and len(teks.split(".")[-1]) == 3:
        teks = teks.replace(".", "")
    elif "," in teks:
        teks = teks.replace(",", "") if len(teks.split(",")[-1]) == 3 else teks.replace(",", ".")
    try:
        return float(teks)
    except ValueError:
        return 0.0


def _col_series(df: pd.DataFrame, col_name: str, default_val):
    if col_name not in df.columns:
        return pd.Series([default_val] * len(df), index=df.index)
    sub = df[col_name]
    if isinstance(sub, pd.DataFrame):
        return sub.iloc[:, 0]
    return sub


def bersihkan_teks(val, default_val: str) -> str:
    if val is None or (isinstance(val, float) and pd.isna(val)):
        return default_val
    teks = re.sub(r"\s+", " ", str(val).strip())
    if not teks or teks.lower() in {"none", "nan", "null", "-"}:
        return default_val
    return teks


def bersihkan_kategori(val) -> str:
    teks = bersihkan_teks(val, "Lainnya")
    if teks == "Lainnya":
        return "Lainnya"
    return KATEGORI_MAP.get(teks.lower(), teks.title())


def _parse_tanggal_series(ser: pd.Series) -> pd.Series:
    dt = pd.to_datetime(ser, format="ISO8601", errors="coerce")
    mask_nat = dt.isna() & ser.notna()
    if mask_nat.any():
        dt_fallback = pd.to_datetime(ser[mask_nat], format="mixed", dayfirst=True, errors="coerce")
        dt = dt.fillna(dt_fallback)
    return dt


def standarisasi_df(df: pd.DataFrame) -> pd.DataFrame:
    if df is None or df.empty:
        return pd.DataFrame()

    work = df.copy()
    work = work.loc[:, ~work.columns.duplicated()]
    col_lookup = {str(c).strip().lower(): c for c in work.columns}

    alias_priority = {
        "id_detail": ["id_detail", "id"],
        "id_pengeluaran": ["id_pengeluaran"],
        "tanggal_nota": ["tanggal_nota", "tanggal_transaksi", "tgl_nota", "tanggal", "tgl", "date"],
        "nama_toko": ["nama_toko", "toko", "pemasok", "supplier", "vendor"],
        "nama_barang": ["nama_barang", "produk", "barang", "item", "bahan"],
        "nama_kategori": ["nama_kategori", "kategori", "category"],
        "jumlah_barang": ["jumlah_barang", "jumlah", "qty", "kuantitas"],
        "satuan_harga": ["satuan_harga", "harga_satuan", "harga"],
        "subtotal": ["subtotal"],
        "total_harga": ["total_harga", "total", "nominal", "subtotal"],
    }

    merged = pd.DataFrame(index=work.index)
    for target_col, aliases in alias_priority.items():
        ser = None
        for alias in aliases:
            orig_col = col_lookup.get(alias)
            if orig_col is not None:
                cand = work[orig_col]
                if isinstance(cand, pd.DataFrame):
                    cand = cand.iloc[:, 0]
                ser = cand if ser is None else ser.combine_first(cand)
        if ser is not None:
            merged[target_col] = ser

    if "tanggal_nota" not in merged.columns:
        return pd.DataFrame()

    merged["tanggal_nota"] = _parse_tanggal_series(_col_series(merged, "tanggal_nota", pd.NaT))
    merged = merged.dropna(subset=["tanggal_nota"]).copy()
    if merged.empty:
        return pd.DataFrame()

    merged["nama_barang"] = _col_series(merged, "nama_barang", "").map(lambda v: bersihkan_teks(v, ""))
    merged = merged[merged["nama_barang"] != ""].copy()
    if merged.empty:
        return pd.DataFrame()

    merged["nama_toko"] = _col_series(merged, "nama_toko", "Toko UMKM").map(lambda v: bersihkan_teks(v, "Toko UMKM"))
    merged["nama_kategori"] = _col_series(merged, "nama_kategori", "Lainnya").map(bersihkan_kategori)

    jml_raw = _col_series(merged, "jumlah_barang", 1.0)
    hrg_raw = _col_series(merged, "satuan_harga", 0.0)
    sub_raw = _col_series(merged, "subtotal", 0.0)
    tot_raw = _col_series(merged, "total_harga", 0.0)

    merged["jumlah_barang"] = pd.Series([parse_angka(v) for v in jml_raw], index=merged.index)
    merged.loc[merged["jumlah_barang"] <= 0, "jumlah_barang"] = 1.0
    merged["satuan_harga"] = pd.Series([parse_angka(v) for v in hrg_raw], index=merged.index).clip(lower=0.0)
    merged["subtotal"] = pd.Series([parse_angka(v) for v in sub_raw], index=merged.index).clip(lower=0.0)
    merged["total_harga"] = pd.Series([parse_angka(v) for v in tot_raw], index=merged.index).clip(lower=0.0)

    mask_sub = (merged["total_harga"] <= 0) & (merged["subtotal"] > 0)
    merged.loc[mask_sub, "total_harga"] = merged.loc[mask_sub, "subtotal"]

    mask_hrg = (merged["satuan_harga"] <= 0) & (merged["total_harga"] > 0)
    merged.loc[mask_hrg, "satuan_harga"] = merged.loc[mask_hrg, "total_harga"] / merged.loc[mask_hrg, "jumlah_barang"]

    mask_tot = (merged["total_harga"] <= 0) & (merged["satuan_harga"] > 0)
    merged.loc[mask_tot, "total_harga"] = merged.loc[mask_tot, "satuan_harga"] * merged.loc[mask_tot, "jumlah_barang"]

    merged = merged[(merged["total_harga"] > 0) | (merged["satuan_harga"] > 0)].copy()
    if merged.empty:
        return pd.DataFrame()

    if "id_detail" in merged.columns and merged["id_detail"].notna().any():
        merged = merged.drop_duplicates(subset=["id_detail"]).copy()
        sort_cols = ["tanggal_nota", "id_detail"]
        sort_asc = [False, False]
    else:
        merged = merged.drop_duplicates(
            subset=["tanggal_nota", "nama_toko", "nama_barang", "jumlah_barang", "satuan_harga", "total_harga"]
        ).copy()
        sort_cols = ["tanggal_nota"]
        sort_asc = [False]

    return merged.sort_values(sort_cols, ascending=sort_asc, kind="mergesort").reset_index(drop=True)


def bersihkan_anomali_df(raw_list, df_tx: pd.DataFrame, api_ok: bool = False) -> pd.DataFrame:
    cols_out = [
        "id_detail",
        "tanggal_nota",
        "nama_toko",
        "nama_barang",
        "nama_kategori",
        "jumlah_barang",
        "satuan_harga",
        "total_harga",
        "catatan_cek",
        "Kategori UI",
    ]
    if raw_list:
        df_v = pd.DataFrame(raw_list)
        if not df_v.empty:
            df_v = df_v.loc[:, ~df_v.columns.duplicated()].copy()
            if "tanggal_nota" in df_v.columns:
                dt_parsed = _parse_tanggal_series(df_v["tanggal_nota"])
                df_v["tanggal_nota"] = dt_parsed.dt.strftime("%Y-%m-%d").fillna(df_v["tanggal_nota"].astype(str))
            else:
                df_v["tanggal_nota"] = ""

            df_v["id_detail"] = _col_series(df_v, "id_detail", None)
            df_v["nama_toko"] = _col_series(df_v, "nama_toko", "Toko UMKM").map(lambda v: bersihkan_teks(v, "Toko UMKM"))
            df_v["nama_barang"] = _col_series(df_v, "nama_barang", "Item").map(lambda v: bersihkan_teks(v, "Item"))
            df_v["nama_kategori"] = _col_series(df_v, "nama_kategori", "Lainnya").map(bersihkan_kategori)
            df_v["jumlah_barang"] = pd.Series(
                [parse_angka(v) for v in _col_series(df_v, "jumlah_barang", 1.0)], index=df_v.index
            )
            df_v["satuan_harga"] = pd.Series(
                [parse_angka(v) for v in _col_series(df_v, "satuan_harga", 0.0)], index=df_v.index
            )
            df_v["total_harga"] = pd.Series(
                [parse_angka(v) for v in _col_series(df_v, "total_harga", 0.0)], index=df_v.index
            )
            df_v["catatan_cek"] = _col_series(df_v, "catatan_cek", "|z-score| > 2").map(
                lambda v: bersihkan_teks(v, "|z-score| > 2")
            )
            cek_low = df_v["catatan_cek"].str.lower().str.strip()
            df_v["Kategori UI"] = np.where(
                cek_low == "nominal/hitung janggal",
                "Salah Hitung / Potensi Typo",
                "Nominal Sangat Tinggi",
            )
            if df_v["id_detail"].notna().any():
                df_v = df_v.drop_duplicates(subset=["id_detail"]).copy()
            else:
                df_v = df_v.drop_duplicates(subset=["tanggal_nota", "nama_barang", "catatan_cek", "total_harga"]).copy()
            return df_v[cols_out].sort_values("tanggal_nota", ascending=False).reset_index(drop=True)

    if api_ok:
        return pd.DataFrame(columns=cols_out)

    if df_tx is not None and not df_tx.empty and len(df_tx) >= 3:
        work = df_tx.copy()
        work["z_score_total"] = work.groupby("nama_kategori")["total_harga"].transform(
            lambda x: (x - x.mean()) / x.std(ddof=0) if x.std(ddof=0) > 0 else 0.0
        )

        def _z_satuan(s: pd.Series) -> pd.Series:
            if len(s) >= 3 and s.std(ddof=0) > 0:
                return (s - s.mean()) / s.std(ddof=0)
            return pd.Series(0.0, index=s.index)

        work["z_score_satuan"] = work.groupby("nama_barang")["satuan_harga"].transform(_z_satuan)
        expected = work["jumlah_barang"] * work["satuan_harga"]
        nilai_tidak_wajar = (
            (work["satuan_harga"] <= 0)
            | (work["jumlah_barang"] <= 0)
            | (work["total_harga"] <= 0)
            | ((work["total_harga"] - expected).abs() > 1.0)
        )
        anomali_z = (work["z_score_total"].abs() > 2.0) | (work["z_score_satuan"].abs() > 2.0)
        mask = nilai_tidak_wajar | anomali_z
        sub = work[mask].copy()
        if not sub.empty:
            sub["catatan_cek"] = np.where(nilai_tidak_wajar.loc[sub.index], "nominal/hitung janggal", "|z-score| > 2")
            sub["Kategori UI"] = np.where(
                sub["catatan_cek"] == "nominal/hitung janggal",
                "Salah Hitung / Potensi Typo",
                "Nominal Sangat Tinggi",
            )
            sub["tanggal_nota"] = sub["tanggal_nota"].dt.strftime("%Y-%m-%d")
            if "id_detail" not in sub.columns:
                sub["id_detail"] = None
            return sub[cols_out].sort_values("tanggal_nota", ascending=False).reset_index(drop=True)

    return pd.DataFrame(columns=cols_out)


def hitung_tren_bahan_baku_lokal(df_tx: pd.DataFrame, kategori_filter: str = "Semua Kategori") -> dict:
    if df_tx is None or df_tx.empty:
        return {"status": "success", "peringatan_inflasi": [], "ringkasan_tren": [], "traceability": {}}

    if kategori_filter and kategori_filter != "Semua Kategori":
        df_baku = df_tx[df_tx["nama_kategori"] == kategori_filter].copy()
    else:
        df_baku = df_tx[df_tx["nama_kategori"].str.lower() == "bahan baku"].copy()
        if df_baku.empty:
            df_baku = df_tx.copy()

    df_baku = df_baku[df_baku["satuan_harga"] > 0].copy()
    if df_baku.empty:
        return {"status": "success", "peringatan_inflasi": [], "ringkasan_tren": [], "traceability": {}}

    sort_cols = ["tanggal_nota", "id_detail"] if ("id_detail" in df_baku.columns and df_baku["id_detail"].notna().any()) else ["tanggal_nota"]
    df_baku = df_baku.sort_values(sort_cols, ascending=True, kind="mergesort").reset_index(drop=True)

    ringkasan = df_baku.groupby("nama_barang", as_index=False).agg(
        jumlah_transaksi=("satuan_harga", "count"),
        harga_awal=("satuan_harga", "first"),
        harga_akhir=("satuan_harga", "last"),
        rata_harga=("satuan_harga", "mean"),
        min_harga=("satuan_harga", "min"),
        max_harga=("satuan_harga", "max"),
        total_pengeluaran=("total_harga", "sum"),
    )
    ringkasan["selisih_harga"] = ringkasan["harga_akhir"] - ringkasan["harga_awal"]
    ringkasan["persen_kenaikan"] = np.where(
        ringkasan["harga_awal"] > 0,
        ((ringkasan["harga_akhir"] - ringkasan["harga_awal"]) / ringkasan["harga_awal"]) * 100.0,
        0.0,
    ).round(2)
    ringkasan["rata_harga"] = ringkasan["rata_harga"].round(0)

    points_map = {
        barang: [float(x) for x in grp["satuan_harga"].tolist()]
        for barang, grp in df_baku.groupby("nama_barang")
    }
    ringkasan["points"] = ringkasan["nama_barang"].map(points_map)

    ringkasan_rutin = (
        ringkasan[ringkasan["jumlah_transaksi"] >= 2]
        .sort_values(by=["persen_kenaikan", "total_pengeluaran", "jumlah_transaksi"], ascending=[False, False, False])
        .reset_index(drop=True)
    )
    records_rutin = ringkasan_rutin.to_dict(orient="records")
    peringatan_inflasi = [
        row for row in records_rutin if row["persen_kenaikan"] is not None and float(row["persen_kenaikan"]) > 10.0
    ]
    return {
        "status": "success",
        "peringatan_inflasi": peringatan_inflasi,
        "ringkasan_tren": records_rutin,
        "traceability": {
            "periode_inflasi_min": df_baku["tanggal_nota"].min().strftime("%Y-%m-%d"),
            "periode_inflasi_max": df_baku["tanggal_nota"].max().strftime("%Y-%m-%d"),
        },
    }


def _baca_env(nama: str) -> str:
    nilai = os.getenv(nama, "").strip()
    if nilai or "__file__" not in globals():
        return nilai
    env_path = os.path.join(os.path.dirname(__file__), ".env")
    if os.path.exists(env_path):
        try:
            with open(env_path, encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if line.startswith(f"{nama}="):
                        return line.split("=", 1)[1].strip()
        except Exception:
            pass
    return ""


def _fetch_backend_db() -> list:
    """Sumber utama: database backend Lapis Labu (Postgres), bukan Supabase."""
    dsn = _baca_env("DATABASE_URL")
    if not dsn:
        return []
    # libpq tidak mengenal sslmode=no-verify (khusus node-postgres)
    dsn = dsn.replace("sslmode=no-verify", "sslmode=require")
    try:
        import psycopg2
    except Exception:
        return []
    sql = """
        SELECT p.id AS id_pengeluaran, p.tanggal_nota, p.nama_toko,
               d.id AS id_detail, pr.nama_barang, pr.satuan_harga, pr.jumlah_barang,
               COALESCE(pr.subtotal, p.total_harga) AS total_harga,
               kb.nama_kategori
        FROM pengeluaran p
        LEFT JOIN detail_pengeluaran d ON d.id_pengeluaran = p.id
        LEFT JOIN produk pr ON pr.id = d.id_produk
        LEFT JOIN kategori_barang kb ON kb.id = pr.id_kategori
        ORDER BY p.tanggal_nota, p.id
    """
    baris = []
    try:
        with psycopg2.connect(dsn, connect_timeout=10) as koneksi:
            with koneksi.cursor() as kursor:
                kursor.execute(sql)
                kolom = [d[0] for d in kursor.description]
                for rek in kursor.fetchall():
                    r = dict(zip(kolom, rek))
                    baris.append({
                        "id_detail": r["id_detail"],
                        "id_pengeluaran": r["id_pengeluaran"],
                        "tanggal_nota": r["tanggal_nota"],
                        "nama_toko": r["nama_toko"] or "Toko UMKM",
                        "nama_barang": r["nama_barang"],
                        "satuan_harga": r["satuan_harga"],
                        "jumlah_barang": r["jumlah_barang"],
                        "total_harga": r["total_harga"],
                        "subtotal": r["total_harga"],
                        "nama_kategori": r["nama_kategori"] or "Lainnya",
                    })
    except Exception:
        return []
    return baris


def _fetch_supabase_rest_fallback() -> list:
    sb_url = os.getenv("SUPABASE_URL", "").strip()
    sb_key = os.getenv("SUPABASE_KEY", "").strip()
    if (not sb_url or not sb_key) and "__file__" in globals():
        env_path = os.path.join(os.path.dirname(__file__), ".env")
        if os.path.exists(env_path):
            try:
                with open(env_path, encoding="utf-8") as f:
                    for line in f:
                        line = line.strip()
                        if line.startswith("SUPABASE_URL=") and not sb_url:
                            sb_url = line.split("=", 1)[1].strip()
                        elif line.startswith("SUPABASE_KEY=") and not sb_key:
                            sb_key = line.split("=", 1)[1].strip()
            except Exception:
                pass
    if not sb_url or not sb_key:
        return []

    endpoint = f"{sb_url.rstrip('/')}/rest/v1/detail_pengeluaran"
    select_expr = (
        "id,id_pengeluaran,id_produk,"
        "pengeluaran(id,tanggal_nota,total_harga,nama_toko,catatan),"
        "produk(id,nama_barang,satuan_harga,jumlah_barang,subtotal,kategori_barang(id,nama_kategori))"
    )
    rows_out = []
    page_size = 1000
    offset = 0
    while True:
        try:
            query_params = {"select": select_expr, "order": "id.asc", "offset": offset, "limit": page_size}
            req_headers = {"apikey": sb_key, "User-Agent": "lapis-labu-dashboard/1.6"}
            batch = None
            try:
                resp = requests.get(endpoint, headers=req_headers, params=query_params, timeout=12)
                if resp.status_code != 200:
                    break
                batch = resp.json()
            except requests.exceptions.SSLError:
                full_url = f"{endpoint}?{urllib.parse.urlencode(query_params)}"
                req_u = urllib.request.Request(full_url, headers=req_headers)
                with urllib.request.urlopen(req_u, context=ssl.create_default_context(), timeout=12) as u_resp:
                    if u_resp.status != 200:
                        break
                    batch = json.loads(u_resp.read().decode("utf-8"))

            if not isinstance(batch, list) or not batch:
                break
            for row in batch:
                peng = row.get("pengeluaran")
                prod = row.get("produk")
                if isinstance(peng, list):
                    peng = peng[0] if peng else None
                if isinstance(prod, list):
                    prod = prod[0] if prod else None
                if not peng or not prod:
                    continue
                kat = prod.get("kategori_barang")
                if isinstance(kat, list):
                    kat = kat[0] if kat else {}
                kat = kat or {}
                sub_val = prod.get("subtotal") if prod.get("subtotal") is not None else peng.get("total_harga")
                rows_out.append({
                    "id_detail": row.get("id"),
                    "id_pengeluaran": row.get("id_pengeluaran"),
                    "tanggal_nota": peng.get("tanggal_nota"),
                    "nama_toko": peng.get("nama_toko") or "Toko UMKM",
                    "nama_barang": prod.get("nama_barang"),
                    "satuan_harga": prod.get("satuan_harga"),
                    "jumlah_barang": prod.get("jumlah_barang"),
                    "total_harga": sub_val,
                    "subtotal": sub_val,
                    "nama_kategori": kat.get("nama_kategori") or "Lainnya",
                })
            if len(batch) < page_size:
                break
            offset += page_size
        except Exception:
            break
    return rows_out


@st.cache_data(ttl=10)
def fetch_all_db_data():
    data_anom = {}
    data_inf = {}
    tx_data = []

    try:
        res_anom = requests.get(f"{API_BASE_URL}/cek-anomali/otomatis", timeout=10)
        if res_anom.status_code == 200:
            parsed_anom = res_anom.json()
            if isinstance(parsed_anom, dict):
                data_anom = parsed_anom
    except Exception:
        data_anom = {}

    try:
        res_inf = requests.get(f"{API_BASE_URL}/tren-bahan-baku/otomatis", timeout=10)
        if res_inf.status_code == 200:
            parsed_inf = res_inf.json()
            if isinstance(parsed_inf, dict):
                data_inf = parsed_inf
    except Exception:
        data_inf = {}

    try:
        res_tx = requests.get(f"{API_BASE_URL}/transaksi", timeout=10)
        if res_tx.status_code == 200:
            parsed_tx = res_tx.json()
            if isinstance(parsed_tx, dict):
                parsed_tx = parsed_tx.get("data") or parsed_tx.get("items") or parsed_tx.get("transaksi") or []
            if isinstance(parsed_tx, list):
                tx_data = parsed_tx
    except Exception:
        tx_data = []

    if not tx_data:
        tx_data = _fetch_backend_db()

    if not tx_data:
        tx_data = _fetch_supabase_rest_fallback()

    return data_anom, data_inf, tx_data


# ==============================================================================
# 4. HEADER & DATA
# ==============================================================================
NAMA_BULAN_LIST = [
    "Semua Bulan",
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
]
NAMA_BULAN_MAP = {nama: idx for idx, nama in enumerate(NAMA_BULAN_LIST) if idx > 0}

uploaded_file = None

data_anom, data_inf, tx_data = fetch_all_db_data()
df_tx = pd.DataFrame()
sumber_data = "Database / API"
using_uploaded = False
upload_error_msg = None

if df_tx.empty and tx_data:
    df_tx = standarisasi_df(pd.DataFrame(tx_data))
    sumber_data = "Database / API"

csv_path = os.path.join(os.path.dirname(__file__), DEFAULT_CLEAN_CSV) if "__file__" in globals() else DEFAULT_CLEAN_CSV
if df_tx.empty and os.path.exists(csv_path):
    try:
        df_tx = standarisasi_df(pd.read_csv(csv_path))
        sumber_data = DEFAULT_CLEAN_CSV
    except Exception:
        df_tx = pd.DataFrame()

if upload_error_msg:
    st.warning(upload_error_msg)


# ==============================================================================
# 5. HALAMAN LAPORAN (TANPA SIDEBAR)
# ==============================================================================
if st.session_state.active_nav == "Laporan":
    st.markdown("<div style='height:6px;'></div>", unsafe_allow_html=True)

    lap_top = st.container(key="lap_top_row")
    t_m1, t_m2, t_m3, t_sp, t_exp, t_back = lap_top.columns(
        [0.65, 0.65, 0.65, 0.75, 1.05, 1.15], gap="small", vertical_alignment="center"
    )
    for col_pm, mode_lbl in [(t_m1, "Harian"), (t_m2, "Mingguan"), (t_m3, "Bulanan")]:
        with col_pm:
            st.button(
                mode_lbl,
                key=f"lap_mode_{mode_lbl}",
                type="primary" if st.session_state.lap_mode == mode_lbl else "secondary",
                on_click=set_lap_mode,
                args=(mode_lbl,),
                use_container_width=True,
            )

    df_lap_period = df_tx.copy()
    lap_periode_lbl = "Semua Periode"

    bulan_lap_opts = ["Semua Periode"] + NAMA_BULAN_LIST[1:]
    if "lap_bulan" not in st.session_state:
        st.session_state.lap_bulan = "Semua Periode"
    if "lap_search" not in st.session_state:
        st.session_state.lap_search = ""

    if not df_lap_period.empty:
        ref_dt_lap = df_lap_period["tanggal_nota"].max()
        if st.session_state.lap_mode == "Harian":
            df_lap_period = df_lap_period[df_lap_period["tanggal_nota"].dt.date == ref_dt_lap.date()]
            lap_periode_lbl = format_tgl_indo(ref_dt_lap)
        elif st.session_state.lap_mode == "Mingguan":
            iso_lap = df_lap_period["tanggal_nota"].dt.isocalendar()
            ref_iso_lap = ref_dt_lap.isocalendar()
            df_lap_period = df_lap_period[(iso_lap.week == ref_iso_lap[1]) & (iso_lap.year == ref_iso_lap[0])]
            lap_periode_lbl = f"Minggu ke-{ref_iso_lap[1]} {ref_iso_lap[0]}"
        else:
            sel_bln_lap = st.session_state.lap_bulan
            if sel_bln_lap != "Semua Periode" and sel_bln_lap in NAMA_BULAN_MAP:
                m_num_lap = NAMA_BULAN_MAP[sel_bln_lap]
                df_lap_period = df_lap_period[df_lap_period["tanggal_nota"].dt.month == m_num_lap]
                yr_lap = int(df_lap_period["tanggal_nota"].dt.year.max()) if not df_lap_period.empty else int(ref_dt_lap.year)
                lap_periode_lbl = f"{sel_bln_lap} {yr_lap}"
            else:
                lap_periode_lbl = "Semua Periode"

    df_lap_filt = df_lap_period.copy()
    if not df_lap_filt.empty and st.session_state.lap_kat != "Semua":
        df_lap_filt = df_lap_filt[df_lap_filt["nama_kategori"] == st.session_state.lap_kat]
    q_search = (st.session_state.lap_search or "").strip().lower()
    if not df_lap_filt.empty and q_search:
        mask_q = (
            df_lap_filt["nama_barang"].str.lower().str.contains(q_search, na=False)
            | df_lap_filt["nama_toko"].str.lower().str.contains(q_search, na=False)
            | df_lap_filt["nama_kategori"].str.lower().str.contains(q_search, na=False)
        )
        df_lap_filt = df_lap_filt[mask_q]

    with t_exp:
        csv_export_bytes = (
            df_lap_filt[["tanggal_nota", "nama_toko", "nama_barang", "nama_kategori", "jumlah_barang", "satuan_harga", "total_harga"]]
            .to_csv(index=False)
            .encode("utf-8")
            if not df_lap_filt.empty
            else b""
        )
        st.download_button(
            "↓ Ekspor CSV",
            data=csv_export_bytes,
            file_name="laporan_pengeluaran_lapis_labu.csv",
            mime="text/csv",
            disabled=df_lap_filt.empty,
            use_container_width=True,
        )
    with t_back:
        st.button("← Beranda", key="lap_back_beranda", on_click=set_nav, args=("Beranda",), use_container_width=True)

    st.markdown("<div style='height:8px;'></div>", unsafe_allow_html=True)

    tot_lap = float(df_lap_filt["total_harga"].sum()) if not df_lap_filt.empty else 0.0
    cnt_lap = int(len(df_lap_filt))
    avg_lap = float(df_lap_filt["total_harga"].mean()) if not df_lap_filt.empty else 0.0

    st.markdown(
        textwrap.dedent(
            f"""
            <div class="ll-kpi-3">
                <div class="ll-kpi-box" style="border-bottom:1px solid {card_border_col};min-height:92px;">
                    <div class="ll-kpi-title">Ringkasan Pengeluaran</div>
                    <div class="ll-kpi-num" style="margin:0.3rem 0 0 0;">{rupiah(tot_lap)}</div>
                </div>
                <div class="ll-kpi-box" style="border-bottom:1px solid {card_border_col};min-height:92px;">
                    <div class="ll-kpi-title">Transaksi ({lap_periode_lbl})</div>
                    <div class="ll-kpi-num" style="margin:0.3rem 0 0 0;">{cnt_lap} transaksi</div>
                </div>
                <div class="ll-kpi-box" style="border-bottom:1px solid {card_border_col};min-height:92px;">
                    <div class="ll-kpi-title">Rata-rata / transaksi</div>
                    <div class="ll-kpi-num" style="margin:0.3rem 0 0 0;">{rupiah(avg_lap)}</div>
                </div>
            </div>
            """
        ).strip(),
        unsafe_allow_html=True,
    )

    sf1, sf2 = st.columns([1.2, 2.8], gap="small", vertical_alignment="center")
    with sf1:
        st.selectbox(
            "Filter Bulan Laporan",
            bulan_lap_opts,
            key="lap_bulan",
            label_visibility="collapsed",
        )
    with sf2:
        st.text_input(
            "Cari pengeluaran atau pemasok",
            key="lap_search",
            placeholder="Cari pengeluaran, nama barang, atau pemasok...",
            label_visibility="collapsed",
        )

    lap_kat_cols = st.container(key="lap_kat_row").columns(
        [0.6, 0.74, 0.67, 0.74, 0.63, 0.85, 0.8], gap="small", vertical_alignment="center"
    )
    for col_k, kat_lbl in zip(lap_kat_cols[:5], ["Semua", "Bahan Baku", "Kemasan", "Operasional", "Lainnya"]):
        with col_k:
            key_safe = kat_lbl.replace(" ", "_")
            st.button(
                kat_lbl,
                key=f"lap_kat_{key_safe}",
                type="primary" if st.session_state.lap_kat == kat_lbl else "secondary",
                on_click=set_lap_kat,
                args=(kat_lbl,),
                use_container_width=True,
            )
    with lap_kat_cols[6]:
        st.button("↺ Reset", key="lap_reset_btn", on_click=reset_lap_filters, use_container_width=True)

    st.markdown("<div style='height:8px;'></div>", unsafe_allow_html=True)

    with st.container(border=True, key="card_laporan_list"):
        per_page_lap = 10
        total_pages_lap = max(1, (cnt_lap + per_page_lap - 1) // per_page_lap)
        st.session_state.lap_page = min(st.session_state.lap_page, total_pages_lap)

        if df_lap_filt.empty:
            st.markdown(
                f"""
                <div style="padding:3rem 1rem;text-align:center;">
                    <div style="font-size:1.8rem;color:{P['muted']};margin-bottom:0.45rem;">📥</div>
                    <div style="font-size:0.95rem;font-weight:700;color:{P['text']};margin-bottom:0.25rem;">Data tidak ditemukan</div>
                    <div style="font-size:0.82rem;color:{P['muted']};">Ubah periode, kategori, atau kata kunci pencarian.</div>
                </div>
                """,
                unsafe_allow_html=True,
            )
            start_idx_lap, end_idx_lap = 0, 0
        else:
            start_i_lap = (st.session_state.lap_page - 1) * per_page_lap
            end_i_lap = min(start_i_lap + per_page_lap, cnt_lap)
            tampil_df = df_lap_filt.iloc[start_i_lap:end_i_lap].copy()
            tampil_df["Tanggal"] = tampil_df["tanggal_nota"].map(format_tgl_indo)
            tampil_df["Pemasok"] = tampil_df["nama_toko"]
            tampil_df["Barang"] = tampil_df["nama_barang"]
            tampil_df["Kategori"] = tampil_df["nama_kategori"]
            tampil_df["Jumlah"] = tampil_df["jumlah_barang"].map(format_qty)
            tampil_df["Harga Satuan"] = tampil_df["satuan_harga"].map(rupiah)
            tampil_df["Total"] = tampil_df["total_harga"].map(rupiah)
            st.dataframe(
                tampil_df[["Tanggal", "Pemasok", "Barang", "Kategori", "Jumlah", "Harga Satuan", "Total"]],
                use_container_width=True,
                hide_index=True,
            )
            start_idx_lap, end_idx_lap = start_i_lap + 1, end_i_lap

        st.markdown(f"<hr style='margin:10px 0;border-color:{P['divider']};'>", unsafe_allow_html=True)
        pg_l, pg_sp, pg_r1, pg_r2, pg_r3 = st.container(key="lap_pg_row").columns(
            [2.4, 1.2, 0.9, 0.55, 0.9], vertical_alignment="center"
        )
        with pg_l:
            st.markdown(
                f"<div class='ll-pg-info'>Menampilkan {start_idx_lap}–{end_idx_lap} dari {cnt_lap} transaksi</div>",
                unsafe_allow_html=True,
            )
        with pg_r1:
            st.button(
                "‹ Sebelumnya",
                key="lap_prev_btn",
                on_click=prev_lap_page,
                disabled=(df_lap_filt.empty or st.session_state.lap_page <= 1),
                use_container_width=True,
            )
        with pg_r2:
            st.markdown(
                f"<div style='text-align:center;font-size:0.8rem;color:{P['text']};font-weight:600;white-space:nowrap;'>{st.session_state.lap_page} / {total_pages_lap}</div>",
                unsafe_allow_html=True,
            )
        with pg_r3:
            st.button(
                "Berikutnya ›",
                key="lap_next_btn",
                on_click=next_lap_page,
                disabled=(df_lap_filt.empty or st.session_state.lap_page >= total_pages_lap),
                use_container_width=True,
            )

    st.markdown("<div style='height:12px;'></div>", unsafe_allow_html=True)

    with st.container(border=True, key="card_laporan_kategori"):
        st.markdown(
            f"<div style='font-size:1rem;font-weight:700;color:{P['text']};margin-bottom:10px;'>Rekap Kategori · {lap_periode_lbl}</div>",
            unsafe_allow_html=True,
        )
        if df_lap_period.empty:
            st.markdown(
                f"<div style='font-size:0.83rem;color:{P['muted']};'>Tidak ada transaksi pada periode ini.</div>",
                unsafe_allow_html=True,
            )
        else:
            kat_rep = (
                df_lap_period.groupby("nama_kategori", as_index=False)
                .agg(jumlah_transaksi=("total_harga", "count"), total_pengeluaran=("total_harga", "sum"))
                .sort_values("total_pengeluaran", ascending=False)
            )
            tot_rep = float(kat_rep["total_pengeluaran"].sum() or 0.0)
            kat_rep["Porsi"] = [f"{p:.1f}%" for p in np.where(tot_rep > 0, (kat_rep["total_pengeluaran"] / tot_rep) * 100.0, 0.0)]
            kat_rep["Total Pengeluaran"] = kat_rep["total_pengeluaran"].map(rupiah)
            kat_rep = kat_rep.rename(columns={"nama_kategori": "Kategori", "jumlah_transaksi": "Transaksi"})
            st.dataframe(
                kat_rep[["Kategori", "Transaksi", "Porsi", "Total Pengeluaran"]],
                use_container_width=True,
                hide_index=True,
            )

    st.stop()

if st.session_state.active_nav != "Beranda":
    with st.container(border=True, key="card_other_page"):
        st.markdown(
            f"<div style='font-size:1.08rem;font-weight:700;color:{P['text']};margin-bottom:6px;'>{st.session_state.active_nav} · Lapis Labu Samarinda</div>"
            f"<div style='font-size:0.84rem;color:{P['muted']};'>Sumber data aktif: <strong style='color:{P['text']};'>{sumber_data}</strong> ({len(df_tx)} baris transaksi)</div>",
            unsafe_allow_html=True,
        )
    st.markdown("<div style='height:12px;'></div>", unsafe_allow_html=True)
    st.button("← Kembali ke Beranda", key="back_from_other", type="primary", on_click=set_nav, args=("Beranda",))
    st.stop()


# ==============================================================================
# 7. PERHITUNGAN METRIK, FILTER BULAN BERANDA & PERINGATAN INFLASI
# ==============================================================================
sel_bulan_beranda = st.session_state.get("bulan_filter_beranda", "Semua Bulan")
if not df_tx.empty and sel_bulan_beranda != "Semua Bulan" and sel_bulan_beranda in NAMA_BULAN_MAP:
    m_num_beranda = NAMA_BULAN_MAP[sel_bulan_beranda]
    df_beranda = df_tx[df_tx["tanggal_nota"].dt.month == m_num_beranda].copy()
else:
    df_beranda = df_tx.copy()

active_periode = st.session_state.get("periode_opt", "Tahun Ini")
active_kategori = st.session_state.get("kategori_opt", "Semua Kategori")

df_ana_top = df_beranda.copy()
if not df_ana_top.empty:
    ref_dt_top = df_ana_top["tanggal_nota"].max()
    if active_periode == "Bulan Ini":
        df_ana_top = df_ana_top[(df_ana_top["tanggal_nota"].dt.month == ref_dt_top.month) & (df_ana_top["tanggal_nota"].dt.year == ref_dt_top.year)]
    elif active_periode == "Tahun Ini":
        df_ana_top = df_ana_top[df_ana_top["tanggal_nota"].dt.year == datetime.now().year]
    if active_kategori != "Semua Kategori":
        df_ana_top = df_ana_top[df_ana_top["nama_kategori"] == active_kategori]

if not df_beranda.empty:
    now = datetime.now()
    ref_dt = df_beranda["tanggal_nota"].max()

    if sel_bulan_beranda != "Semua Bulan":
        df_bulan = df_beranda
    else:
        df_bulan = df_beranda[(df_beranda["tanggal_nota"].dt.month == now.month) & (df_beranda["tanggal_nota"].dt.year == now.year)]
        if df_bulan.empty:
            df_bulan = df_beranda[(df_beranda["tanggal_nota"].dt.month == ref_dt.month) & (df_beranda["tanggal_nota"].dt.year == ref_dt.year)]

    df_hari = df_beranda[df_beranda["tanggal_nota"].dt.date == now.date()]
    if df_hari.empty:
        df_hari_ref = df_beranda[df_beranda["tanggal_nota"].dt.date == ref_dt.date()]
        total_hari = float(df_hari_ref["total_harga"].sum())
        hari_sub = f"{len(df_hari_ref)} transaksi ({ref_dt.strftime('%d %b')})"
    else:
        total_hari = float(df_hari["total_harga"].sum())
        hari_sub = f"{len(df_hari)} transaksi tercatat"

    iso_col = df_beranda["tanggal_nota"].dt.isocalendar()
    now_iso = now.isocalendar()
    df_minggu = df_beranda[(iso_col.week == now_iso[1]) & (iso_col.year == now_iso[0])]
    if df_minggu.empty:
        ref_iso = ref_dt.isocalendar()
        df_minggu = df_beranda[(iso_col.week == ref_iso[1]) & (iso_col.year == ref_iso[0])]

    total_bulan = float(df_bulan["total_harga"].sum())
    total_minggu = float(df_minggu["total_harga"].sum())
    transaksi_count = int(len(df_bulan))
    top_kat = df_beranda.groupby("nama_kategori")["total_harga"].sum().idxmax()

    grup_tx = df_beranda.groupby("id_pengeluaran", dropna=False)
    latest_tx = (
        grup_tx.agg(
            tanggal_nota=("tanggal_nota", "max"),
            nama_toko=("nama_toko", "first"),
            total_harga=("total_harga", "sum"),
            jumlah=("id_detail", "count"),
        )
        .reset_index()
        .sort_values(by=["tanggal_nota", "id_pengeluaran"], ascending=False, kind="mergesort")
        .head(5)
    )
    total_5_tx = float(latest_tx["total_harga"].sum())
else:
    total_bulan = total_hari = total_minggu = transaksi_count = total_5_tx = 0
    top_kat = "-"
    hari_sub = f"0 transaksi ({sel_bulan_beranda})" if sel_bulan_beranda != "Semua Bulan" else "0 transaksi tercatat"
    latest_tx = pd.DataFrame()

inf_source = hitung_tren_bahan_baku_lokal(df_ana_top, kategori_filter=active_kategori)
peringatan = inf_source.get("peringatan_inflasi", []) if isinstance(inf_source, dict) else []
tren_list = inf_source.get("ringkasan_tren", []) if isinstance(inf_source, dict) else []
inf_trace = inf_source.get("traceability", {}) if isinstance(inf_source, dict) else {}

spend_map = {}
tx_cnt_map = {}
if not df_ana_top.empty:
    df_baku_rank = df_ana_top[df_ana_top["nama_kategori"] == "Bahan Baku"] if active_kategori == "Semua Kategori" else df_ana_top
    if df_baku_rank.empty:
        df_baku_rank = df_ana_top
    spend_map = df_baku_rank.groupby("nama_barang")["total_harga"].sum().to_dict()
    tx_cnt_map = df_baku_rank.groupby("nama_barang")["total_harga"].count().to_dict()


def _tren_sort_key(row: dict):
    nm = bersihkan_teks(row.get("nama_barang"), "Bahan Baku")
    pct_v = float(row.get("persen_kenaikan") or 0.0)
    sp_v = parse_angka(row.get("total_pengeluaran")) or float(spend_map.get(nm, 0.0))
    cnt_v = int(row.get("jumlah_transaksi") or tx_cnt_map.get(nm, 0))
    # Barang paling sering dibeli tampil lebih dulu; persen jadi penentu kedua.
    return (cnt_v, abs(pct_v) >= 0.05, pct_v, sp_v)


if tren_list:
    tren_list = sorted(tren_list, key=_tren_sort_key, reverse=True)

p_min = inf_trace.get("periode_inflasi_min")
p_max = inf_trace.get("periode_inflasi_max")
if (not p_min or not p_max) and not df_ana_top.empty:
    p_min = df_ana_top["tanggal_nota"].min().strftime("%Y-%m-%d")
    p_max = df_ana_top["tanggal_nota"].max().strftime("%Y-%m-%d")
if p_min and p_max:
    try:
        dt_min_s = format_tgl_indo(p_min)
        dt_max_s = format_tgl_indo(p_max)
        periode_inf_lbl = f"periode {dt_min_s} – {dt_max_s}" if dt_min_s != dt_max_s else f"tanggal {dt_max_s}"
    except Exception:
        periode_inf_lbl = "periode pencatatan aktif"
else:
    periode_inf_lbl = f"bulan {sel_bulan_beranda}" if sel_bulan_beranda != "Semua Bulan" else "periode pencatatan aktif"

valid_tren = [
    row for row in tren_list
    if parse_angka(row.get("harga_awal")) > 0
    and parse_angka(row.get("harga_akhir")) > 0
    and int(row.get("jumlah_transaksi") or 0) >= 2
]
valid_peringatan = [
    row for row in peringatan
    if parse_angka(row.get("harga_awal")) > 0
    and parse_angka(row.get("harga_akhir")) > 0
    and float(row.get("persen_kenaikan") or 0.0) > 10.0
]

top_inf = None
if valid_peringatan:
    top_inf = sorted(valid_peringatan, key=_tren_sort_key, reverse=True)[0]
elif valid_tren:
    top_inf = valid_tren[0]

if top_inf is not None:
    nama_inf = bersihkan_teks(top_inf.get("nama_barang"), "Bahan Baku")
    persen_inf = float(top_inf.get("persen_kenaikan") or 0.0)
    harga_awal_inf = rupiah(parse_angka(top_inf.get("harga_awal")))
    harga_akhir_inf = rupiah(parse_angka(top_inf.get("harga_akhir")))
    rata_val = parse_angka(top_inf.get("rata_harga"))
    rata_inf = rupiah(rata_val) if rata_val > 0 else harga_akhir_inf
    jml_tx_inf = int(top_inf.get("jumlah_transaksi") or 0)

    if persen_inf > 10.0:
        inf_badge_title = "Peringatan Inflasi:"
        extra_spike = (
            f" ({len(valid_peringatan)} bahan baku tercatat naik &gt;10%)"
            if len(valid_peringatan) > 1
            else ""
        )
        inf_msg_html = (
            f"Harga satuan '<strong>{nama_inf}</strong>' naik <strong>{persen_inf:.1f}%</strong>{extra_spike} "
            f"(dari <strong>{harga_awal_inf}</strong> menjadi <strong>{harga_akhir_inf}</strong>, "
            f"rata-rata <strong>{rata_inf}</strong> pada {jml_tx_inf} transaksi, {periode_inf_lbl}). "
            f"Cek kembali HPP Lapis Labu atau pertimbangkan pemasok pembanding."
        )
    elif persen_inf >= 0.1:
        inf_badge_title = "Pantauan Inflasi Bahan Baku:"
        inf_msg_html = (
            f"Harga satuan '<strong>{nama_inf}</strong>' naik ringan <strong>{persen_inf:.1f}%</strong> "
            f"(dari <strong>{harga_awal_inf}</strong> menjadi <strong>{harga_akhir_inf}</strong>, "
            f"rata-rata <strong>{rata_inf}</strong> pada {jml_tx_inf} transaksi, {periode_inf_lbl}). Pantau HPP secara berkala."
        )
    elif persen_inf <= -0.1:
        inf_badge_title = "Pantauan Inflasi Bahan Baku:"
        inf_msg_html = (
            f"Harga satuan '<strong>{nama_inf}</strong>' turun <strong>{abs(persen_inf):.1f}%</strong> "
            f"(dari <strong>{harga_awal_inf}</strong> menjadi <strong>{harga_akhir_inf}</strong> pada {periode_inf_lbl}). "
            f"Tidak ada lonjakan harga pada {len(valid_tren)} bahan baku rutin saat ini."
        )
    else:
        contoh_items = []
        for it in valid_tren[:2]:
            nm_c = bersihkan_teks(it.get("nama_barang"), "Bahan Baku")
            hrg_c = rupiah(parse_angka(it.get("harga_akhir")))
            contoh_items.append(f"<strong>{nm_c}</strong> ({hrg_c})")
        contoh_str = ", ".join(contoh_items) if contoh_items else f"<strong>{nama_inf}</strong> ({harga_akhir_inf})"
        inf_badge_title = "Pantauan Harga Aktif:"
        inf_msg_html = (
            f"Dari <strong>{len(valid_tren)} item rutin</strong> ({active_kategori}) pada {periode_inf_lbl}, "
            f"harga satuan tercatat konsisten tanpa kenaikan &gt;10% (misal {contoh_str})."
        )
elif not df_ana_top.empty:
    df_baku_chk = df_ana_top[df_ana_top["nama_kategori"] == "Bahan Baku"] if active_kategori == "Semua Kategori" else df_ana_top
    if df_baku_chk.empty:
        df_baku_chk = df_ana_top
    top_row = df_baku_chk.sort_values("total_harga", ascending=False).iloc[0]
    nama_inf = bersihkan_teks(top_row.get("nama_barang"), "Bahan Baku")
    harga_akhir_inf = rupiah(top_row.get("satuan_harga"))
    inf_badge_title = "Status Harga Bahan Baku:"
    inf_msg_html = (
        f"Belum terdapat riwayat berulang (minimal 2 transaksi per bahan) pada {periode_inf_lbl} untuk menghitung tren inflasi; "
        f"harga tercatat untuk '<strong>{nama_inf}</strong>' saat ini <strong>{harga_akhir_inf}</strong> per satuan."
    )
else:
    inf_badge_title = "Status Harga Bahan Baku:"
    inf_msg_html = f"Belum ada data transaksi pada filter aktif ({sel_bulan_beranda} · {active_kategori}) untuk memantau tren kenaikan harga."

st.markdown(
    textwrap.dedent(
        f"""
        <div class="ll-alert">
            <div class="ll-alert-badge">!</div>
            <div style="font-size:0.875rem;color:{P['text']};line-height:1.5;">
                <b>{inf_badge_title}</b> {inf_msg_html}
            </div>
        </div>
        """
    ).strip(),
    unsafe_allow_html=True,
)


# ==============================================================================
# 8. KPI ROW 1 & SPARKLINE ROW 2
# ==============================================================================
st.markdown(
    textwrap.dedent(
        f"""
        <div class="ll-kpi-4">
            <div class="ll-kpi-box">
                <div class="ll-kpi-title">Bulan Ini</div>
                <div class="ll-kpi-num">{rupiah(total_bulan)}</div>
                <div class="ll-kpi-sub">Dari {sumber_data}</div>
            </div>
            <div class="ll-kpi-box">
                <div class="ll-kpi-title">Hari Ini</div>
                <div class="ll-kpi-num">{rupiah(total_hari)}</div>
                <div class="ll-kpi-sub">{hari_sub}</div>
            </div>
            <div class="ll-kpi-box">
                <div class="ll-kpi-title">Minggu Ini</div>
                <div class="ll-kpi-num">{rupiah(total_minggu)}</div>
                <div class="ll-kpi-sub">Kalkulasi Data Aktif</div>
            </div>
            <div class="ll-kpi-box">
                <div class="ll-kpi-title">Transaksi Bulan Ini</div>
                <div class="ll-kpi-num">{transaksi_count} transaksi</div>
                <div class="ll-kpi-sub">Top: {top_kat}</div>
            </div>
        </div>
        """
    ).strip(),
    unsafe_allow_html=True,
)

tren_items = []
seen_items = set()
if tren_list:
    for item in tren_list:
        if len(tren_items) >= 4:
            break
        nama_b = bersihkan_teks(item.get("nama_barang"), "Item")
        if nama_b in seen_items:
            continue
        pts = [parse_angka(v) for v in (item.get("points") or []) if parse_angka(v) > 0]
        if not pts and not df_ana_top.empty:
            pts = (
                df_ana_top[df_ana_top["nama_barang"] == nama_b]
                .sort_values("tanggal_nota")["satuan_harga"]
                .dropna()
                .tolist()
            )
        harga_b = item.get("harga_akhir") if item.get("harga_akhir") is not None else (pts[-1] if pts else np.nan)
        min_b = parse_angka(item.get("min_harga")) or (float(min(pts)) if pts else 0.0)
        max_b = parse_angka(item.get("max_harga")) or (float(max(pts)) if pts else 0.0)
        cnt_b = int(item.get("jumlah_transaksi") or len(pts))
        if item.get("persen_kenaikan") is not None:
            pct_b = float(item.get("persen_kenaikan"))
        elif len(pts) >= 2 and float(pts[0]) > 0:
            pct_b = (float(pts[-1]) - float(pts[0])) / float(pts[0]) * 100.0
        else:
            pct_b = 0.0
        tren_items.append({
            "nama_barang": nama_b,
            "harga_akhir": harga_b,
            "min_harga": min_b,
            "max_harga": max_b,
            "jumlah_transaksi": cnt_b,
            "persen_kenaikan": pct_b,
            "points": pts,
        })
        seen_items.add(nama_b)

if len(tren_items) < 4 and not df_ana_top.empty:
    top_brg = df_ana_top.groupby("nama_barang").size().sort_values(ascending=False).index.tolist()
    for brg in top_brg:
        if len(tren_items) >= 4:
            break
        if brg in seen_items:
            continue
        sub_b = df_ana_top[df_ana_top["nama_barang"] == brg].sort_values("tanggal_nota")
        sub_b_pos = sub_b[sub_b["satuan_harga"] > 0].copy()
        if not sub_b_pos.empty:
            weekly_s = sub_b_pos.set_index("tanggal_nota")["satuan_harga"].resample("W").mean().dropna()
            if len(weekly_s) > 12:
                weekly_s = sub_b_pos.set_index("tanggal_nota")["satuan_harga"].resample("ME").mean().dropna()
            pts = [float(v) for v in weekly_s.tolist()] if len(weekly_s) >= 2 else [float(v) for v in sub_b_pos["satuan_harga"].tolist()]
        else:
            pts = []
        akhir_b = float(pts[-1]) if pts else np.nan
        min_b = float(min(pts)) if pts else 0.0
        max_b = float(max(pts)) if pts else 0.0
        pct_b = ((float(pts[-1]) - float(pts[0])) / float(pts[0]) * 100.0) if len(pts) >= 2 and float(pts[0]) > 0 else 0.0
        tren_items.append({
            "nama_barang": brg,
            "harga_akhir": akhir_b,
            "min_harga": min_b,
            "max_harga": max_b,
            "jumlah_transaksi": len(pts),
            "persen_kenaikan": pct_b,
            "points": pts,
        })
        seen_items.add(brg)

while len(tren_items) < 4:
    tren_items.append({"nama_barang": "-", "harga_akhir": np.nan, "min_harga": 0.0, "max_harga": 0.0, "jumlah_transaksi": 0, "persen_kenaikan": None, "points": []})

spark_html = []
for row in tren_items[:4]:
    pct_raw = row.get("persen_kenaikan")
    pts = row.get("points") or []
    if row["nama_barang"] == "-" or pct_raw is None:
        badge_txt = "–"
        col_s, bg_s = P["muted"], P["badge_bg"]
    elif len(pts) < 2:
        badge_txt = "1x beli"
        col_s, bg_s = P["muted"], P["badge_bg"]
    else:
        pct_val = float(pct_raw)
        if pct_val >= 0.1:
            col_s, bg_s, sym_s = "#DC2626", "#FEF2F2", "▲"
            badge_txt = f"{sym_s} {abs(pct_val):.1f}%"
        elif pct_val <= -0.1:
            col_s, bg_s, sym_s = "#DC2626", "#FEF2F2", "▼"
            badge_txt = f"{sym_s} {abs(pct_val):.1f}%"
        else:
            col_s, bg_s = "#15803D", "#F0FDF4"
            badge_txt = "Stabil"

    # Grafik hanya digambar bila harga benar-benar bergerak; stabil = garis datar tidak informatif.
    arr = np.array(pts, dtype=float) if len(pts) >= 2 else np.array([], dtype=float)
    mn = float(np.min(arr)) if arr.size else 0.0
    mx = float(np.max(arr)) if arr.size else 0.0
    pct_val = float(pct_raw or 0.0)
    berubah = arr.size >= 2 and mx > mn and abs(pct_val) >= 0.1

    if berubah:
        norm_y = 28.0 - ((arr - mn) / (mx - mn)) * 22.0
        n_pt = len(norm_y)
        xs = [(i / max(1, n_pt - 1)) * 100.0 for i in range(n_pt)]
        ys = [float(y) for y in norm_y]

        path_d = f"M {xs[0]:.1f},{ys[0]:.1f}"
        for i in range(1, n_pt):
            path_d += f" L {xs[i]:.1f},{ys[i]:.1f}"

        arah_s = "naik" if pct_val > 0 else "turun"
        svg_s = (
            f'<div style="padding:0.15rem 1.15rem 0.65rem 1.15rem;">'
            f'<svg viewBox="0 0 100 40" preserveAspectRatio="none" style="width:100%;height:44px;display:block;">'
            f'<path d="{path_d}" fill="none" stroke="{col_s}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />'
            f'<circle cx="{xs[0]:.1f}" cy="{ys[0]:.1f}" r="1.9" fill="none" stroke="{col_s}" stroke-width="1.5" vector-effect="non-scaling-stroke" />'
            f'<circle cx="{xs[-1]:.1f}" cy="{ys[-1]:.1f}" r="2.4" fill="{col_s}" />'
            f'<text x="100" y="38" text-anchor="end" font-size="7" fill="{col_s}" font-weight="700">{arah_s} {abs(pct_val):.1f}%</text>'
            f"</svg></div>"
        )
    elif arr.size >= 2:
        svg_s = (
            f'<div style="height:44px;padding:0.15rem 1.15rem 0.65rem 1.15rem;display:flex;align-items:center;">'
            f'<span style="font-size:0.72rem;color:#15803D;">Stabil · {len(pts)} pembelian tanpa perubahan harga</span>'
            f"</div>"
        )
    else:
        svg_s = '<div style="height:44px;padding:0.15rem 1.15rem 0.65rem 1.15rem;"></div>'

    spark_html.append(
        textwrap.dedent(
            f"""
            <div class="ll-spark-box">
                <div style="padding:0 1.15rem;font-size:0.83rem;color:{P['muted']};font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{row['nama_barang']}<span style="color:{P['accent']};font-weight:600;"> · {int(row.get('jumlah_transaksi') or 0)}× dibeli</span></div>
                <div style="padding:0.2rem 1.15rem 0.5rem 1.15rem;display:flex;justify-content:space-between;align-items:baseline;gap:0.4rem;flex-wrap:wrap;">
                    <span style="font-size:1.32rem;font-weight:700;color:{P['text']};letter-spacing:-0.02em;">{rupiah(row['harga_akhir'])}</span>
                    <span style="background:{bg_s};color:{col_s};font-size:0.72rem;font-weight:600;padding:3px 8px;border-radius:999px;white-space:nowrap;">{badge_txt}</span>
                </div>
                {svg_s}
            </div>
            """
        ).strip()
    )

st.markdown(f'<div class="ll-spark-4">{"".join(spark_html)}</div>', unsafe_allow_html=True)
st.markdown(
    f"<div style='font-size:0.72rem;color:{P['muted']};margin:-4px 0 0 2px;'>"
    f"Grafik harga hanya tampil bila terdeteksi perubahan; item stabil ditandai 'Stabil'.</div>",
    unsafe_allow_html=True,
)


# ==============================================================================
# 9. ANALITIK PENGELUARAN
# ==============================================================================
with st.container(border=True, key="card_analitik"):
    ah1, ah2, ah3 = st.container(key="ana_hdr_row").columns([1.65, 2.0, 1.25], gap="medium", vertical_alignment="center")
    with ah1:
        st.markdown(
            f"<div style='margin-bottom:2px;'>"
            f"<h3 style='font-size:1.125rem;font-weight:700;margin:0;color:{P['text']};'>Analitik Pengeluaran</h3>"
            f"<p style='color:{P['muted']};font-size:0.8125rem;margin:2px 0 0 0;line-height:1.35;'>Pilih jenis analisis, periksa detail grafik bila perlu</p>"
            f"</div>",
            unsafe_allow_html=True,
        )
    with ah2:
        analisis_opt = st.selectbox(
            "Jenis Analisis",
            [
                "Tren Pengeluaran Mingguan & Harian",
                "Analisis Komposisi Kategori Pengeluaran",
                "Detail Pergerakan Harga & Regresi",
            ],
            key="analisis_opt",
            label_visibility="collapsed",
        )
    with ah3:
        teks_btn_atas = "Sembunyikan Detail Grafik" if st.session_state.show_chart else "Lihat Detail Grafik"
        st.button(teks_btn_atas, key="btn_chart_top", on_click=toggle_chart, use_container_width=True)

    st.markdown(f"<hr style='margin:10px 0;border-color:{P['divider']};'>", unsafe_allow_html=True)

    kat_options = list(KATEGORI_STANDAR)
    if not df_beranda.empty:
        extra_kats = sorted([k for k in df_beranda["nama_kategori"].dropna().unique().tolist() if k not in kat_options])
        kat_options.extend(extra_kats)

    f1, f2, f3 = st.container(key="ana_filter_row").columns([1.25, 1.25, 2.5], vertical_alignment="center")
    with f1:
        periode_opt = st.selectbox("Periode", ["Tahun Ini", "Bulan Ini", "Semua Data"], key="periode_opt", label_visibility="collapsed")
    with f2:
        kategori_opt = st.selectbox("Kategori", ["Semua Kategori"] + kat_options, key="kategori_opt", label_visibility="collapsed")

    df_ana = df_beranda.copy()
    if not df_ana.empty:
        ref_dt = df_ana["tanggal_nota"].max()
        if periode_opt == "Bulan Ini":
            df_ana = df_ana[(df_ana["tanggal_nota"].dt.month == ref_dt.month) & (df_ana["tanggal_nota"].dt.year == ref_dt.year)]
        elif periode_opt == "Tahun Ini":
            df_ana = df_ana[df_ana["tanggal_nota"].dt.year == datetime.now().year]
        if kategori_opt != "Semua Kategori":
            df_ana = df_ana[df_ana["nama_kategori"] == kategori_opt]

    if not df_ana.empty:
        dt_ana_min = df_ana["tanggal_nota"].min()
        dt_ana_max = df_ana["tanggal_nota"].max()
        if dt_ana_min.month == dt_ana_max.month and dt_ana_min.year == dt_ana_max.year:
            periode_range_lbl = f"{BULAN_INDO[dt_ana_max.month]} {dt_ana_max.year}"
        elif dt_ana_min.year == dt_ana_max.year:
            periode_range_lbl = f"{BULAN_INDO[dt_ana_min.month]}–{BULAN_INDO[dt_ana_max.month]} {dt_ana_max.year}"
        else:
            periode_range_lbl = f"{BULAN_INDO[dt_ana_min.month]} {dt_ana_min.year}–{BULAN_INDO[dt_ana_max.month]} {dt_ana_max.year}"
    else:
        periode_range_lbl = "-"

    reg_ctx = None
    if not df_ana.empty and analisis_opt == "Detail Pergerakan Harga & Regresi" and st.session_state.show_chart:
        df_reg_base = (
            df_ana[df_ana["nama_kategori"] == "Bahan Baku"]
            if (kategori_opt == "Semua Kategori" and (df_ana["nama_kategori"] == "Bahan Baku").any())
            else df_ana
        )
        df_reg_base = df_reg_base[df_reg_base["satuan_harga"] > 0].copy()
        if not df_reg_base.empty:
            sort_r_cols = (
                ["tanggal_nota", "id_detail"]
                if ("id_detail" in df_reg_base.columns and df_reg_base["id_detail"].notna().any())
                else ["tanggal_nota"]
            )
            df_reg_sorted = df_reg_base.sort_values(sort_r_cols, ascending=True, kind="mergesort")
            cand_stats = []
            for brg, grp in df_reg_sorted.groupby("nama_barang"):
                n_tx = len(grp)
                h_awal = float(grp["satuan_harga"].iloc[0])
                h_akhir = float(grp["satuan_harga"].iloc[-1])
                pct_u = ((h_akhir - h_awal) / h_awal * 100.0) if (n_tx >= 2 and h_awal > 0) else 0.0
                tot_u = float(grp["total_harga"].sum())
                cand_stats.append((brg, abs(pct_u) >= 0.05, abs(pct_u), tot_u, n_tx))
            cand_stats.sort(key=lambda x: (x[1], x[2], x[3], x[4]), reverse=True)
            item_pilih = cand_stats[0][0]

            sub_r = df_reg_sorted[df_reg_sorted["nama_barang"] == item_pilih].copy()
            sub_r["ym"] = sub_r["tanggal_nota"].dt.to_period("M")
            n_months = sub_r["ym"].nunique()

            if n_months >= 2:
                df_m = sub_r.groupby("ym", as_index=False)["satuan_harga"].mean().sort_values("ym").reset_index(drop=True)
                p0 = df_m["ym"].iloc[0]
                x_vals = np.array([(p.year - p0.year) * 12 + (p.month - p0.month) for p in df_m["ym"]], dtype=float)
                y_vals = df_m["satuan_harga"].to_numpy(dtype=float)
                x_labels = [BULAN_INDO[p.month] for p in df_m["ym"]]
                hover_labels = [f"{BULAN_INDO[p.month]} {p.year}" for p in df_m["ym"]]
                if np.ptp(y_vals) == 0 or np.ptp(x_vals) == 0:
                    slope_bln = 0.0
                    y_pred = y_vals.copy()
                else:
                    slope_bln, intercept_bln = np.polyfit(x_vals, y_vals, 1)
                    y_pred = slope_bln * x_vals + intercept_bln
            else:
                x_vals = (sub_r["tanggal_nota"] - sub_r["tanggal_nota"].min()).dt.days.to_numpy(dtype=float)
                y_vals = sub_r["satuan_harga"].to_numpy(dtype=float)
                x_labels = [f"{d.day} {BULAN_INDO[d.month]}" for d in sub_r["tanggal_nota"]]
                hover_labels = [f"{d.day} {BULAN_INDO[d.month]} {d.year}" for d in sub_r["tanggal_nota"]]
                if len(sub_r) < 2 or np.ptp(y_vals) == 0 or np.ptp(x_vals) == 0:
                    slope_bln = 0.0
                    y_pred = y_vals.copy()
                else:
                    slope_hari, intercept_hari = np.polyfit(x_vals, y_vals, 1)
                    slope_bln = slope_hari * 30.0
                    y_pred = slope_hari * x_vals + intercept_hari

            dt_min_r = sub_r["tanggal_nota"].min()
            dt_max_r = sub_r["tanggal_nota"].max()
            if dt_min_r.month == dt_max_r.month and dt_min_r.year == dt_max_r.year:
                rentang_bln_lbl = f"{BULAN_INDO[dt_max_r.month]} {dt_max_r.year}"
            elif dt_min_r.year == dt_max_r.year:
                rentang_bln_lbl = f"{BULAN_INDO[dt_min_r.month]}–{BULAN_INDO[dt_max_r.month]} {dt_max_r.year}"
            else:
                rentang_bln_lbl = f"{BULAN_INDO[dt_min_r.month]} {dt_min_r.year}–{BULAN_INDO[dt_max_r.month]} {dt_max_r.year}"

            if abs(slope_bln) < 1.0:
                slope_hdr_lbl = "Rp0/bulan"
            elif slope_bln > 0:
                slope_hdr_lbl = f"+{rupiah(round(slope_bln))}/bulan"
            else:
                slope_hdr_lbl = f"-{rupiah(round(abs(slope_bln)))}/bulan"

            h_awal_r = float(sub_r["satuan_harga"].iloc[0])
            h_akhir_r = float(sub_r["satuan_harga"].iloc[-1])
            rata_r = float(sub_r["satuan_harga"].mean())
            pct_r = ((h_akhir_r - h_awal_r) / h_awal_r * 100.0) if (len(sub_r) >= 2 and h_awal_r > 0) else 0.0
            kat_item_r = bersihkan_kategori(sub_r["nama_kategori"].iloc[0]) if "nama_kategori" in sub_r.columns else "Bahan Baku"

            reg_ctx = {
                "item": item_pilih,
                "kategori": kat_item_r,
                "x_labels": x_labels,
                "hover_labels": hover_labels,
                "y_vals": y_vals,
                "y_pred": y_pred,
                "slope_bln": float(slope_bln),
                "slope_hdr_lbl": slope_hdr_lbl,
                "rentang_bln_lbl": rentang_bln_lbl,
                "harga_awal": h_awal_r,
                "harga_akhir": h_akhir_r,
                "min_harga": float(sub_r["satuan_harga"].min()),
                "max_harga": float(sub_r["satuan_harga"].max()),
                "rata_harga": rata_r,
                "persen_ubah": pct_r,
                "jml_tx": int(len(sub_r)),
                "jml_toko": int(sub_r["nama_toko"].nunique()) if "nama_toko" in sub_r.columns else 1,
                "total_spend": float(sub_r["total_harga"].sum()),
            }

    with f3:
        if reg_ctx is not None:
            f3_txt = f"Regresi: {reg_ctx['slope_hdr_lbl']} ({reg_ctx['item']}, {reg_ctx['rentang_bln_lbl']})"
        elif analisis_opt == "Analisis Komposisi Kategori Pengeluaran" and not df_ana.empty:
            df_kat_hdr = df_ana.groupby("nama_kategori", as_index=False)["total_harga"].sum().sort_values("total_harga", ascending=False)
            tot_ana_hdr = float(df_kat_hdr["total_harga"].sum() or 0.0)
            top_k_hdr = df_kat_hdr["nama_kategori"].iloc[0]
            top_v_hdr = float(df_kat_hdr["total_harga"].iloc[0])
            top_p_hdr = (top_v_hdr / tot_ana_hdr * 100.0) if tot_ana_hdr > 0 else 0.0
            per_tag = f"{periode_range_lbl} ({periode_opt})" if periode_opt == "Bulan Ini" else periode_range_lbl
            f3_txt = f"{per_tag} · Total {rupiah(tot_ana_hdr)} · Tertinggi: {top_k_hdr} {top_p_hdr:.1f}%"
        else:
            f3_txt = f"Periode Aktif: {periode_opt} ({periode_range_lbl}) · {kategori_opt} ({len(df_ana)} data)"
        st.markdown(
            f"<div class='ll-ana-meta'>{f3_txt}</div>",
            unsafe_allow_html=True,
        )

    st.markdown("<div style='height:4px;'></div>", unsafe_allow_html=True)

    hari_order = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    hari_indo = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]
    daily_avg_s = pd.Series(0.0, index=hari_order)
    if not df_ana.empty:
        df_daily = (
            df_ana.assign(_tgl=df_ana["tanggal_nota"].dt.normalize())
            .groupby("_tgl", as_index=False)["total_harga"]
            .sum()
        )
        df_daily["_hari"] = df_daily["_tgl"].dt.day_name()
        daily_avg_s = df_daily.groupby("_hari")["total_harga"].mean().reindex(hari_order).fillna(0.0)

    if st.session_state.show_chart:
        if df_ana.empty:
            st.info(f"Tidak ada data transaksi untuk kategori **{kategori_opt}** pada periode **{periode_opt}**.")
        elif analisis_opt == "Tren Pengeluaran Mingguan & Harian":
            cp1, cp2 = st.container(key="ana_row_tren").columns(2, gap="large")
            with cp1:
                tmp_w = df_ana.copy()
                tmp_w["pekan"] = tmp_w["tanggal_nota"].dt.to_period("W")
                df_w = tmp_w.groupby("pekan")["total_harga"].sum().sort_index().tail(12).reset_index()
                df_w["Minggu"] = [f"W{i + 1}" for i in range(len(df_w))]
                df_w["Rentang"] = [
                    f"{p.start_time.day:02d} {BULAN_INDO[p.start_time.month]}–{p.end_time.day:02d} {BULAN_INDO[p.end_time.month]}"
                    for p in df_w["pekan"]
                ]

                fig_w = go.Figure()
                fig_w.add_trace(
                    go.Scatter(
                        x=df_w["Minggu"],
                        y=df_w["total_harga"],
                        customdata=df_w["Rentang"],
                        mode="lines+markers",
                        line=dict(color=P["accent"], width=2.5, shape="linear"),
                        fill="tozeroy",
                        fillcolor="rgba(249, 115, 22, 0.10)",
                        marker=dict(
                            size=8,
                            color=P["card_bg"],
                            line=dict(color=P["accent"], width=2.4),
                        ),
                        hovertemplate="%{x} (%{customdata}): Rp%{y:,.0f}<extra></extra>",
                    )
                )
                min_w = float(df_w["total_harga"].min() or 0.0)
                max_w = max(float(df_w["total_harga"].max() or 1.0), 1.0)
                if len(df_w) >= 2 and max_w > min_w:
                    span_w = max_w - min_w
                    pad_w = max(span_w * 0.22, max_w * 0.06)
                    y_low_w = max(0.0, min_w - pad_w)
                    y_high_w = max_w + pad_w
                else:
                    y_low_w = 0.0
                    y_high_w = max_w * 1.18
                ticks_w = [y_low_w, (y_low_w + y_high_w) / 2.0, y_high_w]
                fig_w.update_layout(
                    title=dict(text="Tren Mingguan (Line Chart)", font=dict(size=13, color=P["text"])),
                    height=265,
                    paper_bgcolor=P["card_bg"],
                    plot_bgcolor=P["card_bg"],
                    margin=dict(l=6, r=10, t=36, b=6),
                    xaxis=dict(showgrid=False, tickfont=dict(size=11, color=P["muted"])),
                    yaxis=dict(
                        range=[y_low_w, y_high_w],
                        tickvals=ticks_w,
                        ticktext=[singkat_rp(v) for v in ticks_w],
                        gridcolor=P["chart_grid"],
                        tickfont=dict(size=11, color=P["muted"]),
                    ),
                )
                st.plotly_chart(fig_w, use_container_width=True, config={"displayModeBar": False, "responsive": True})

            with cp2:
                df_h = pd.DataFrame({"hari_eng": hari_order, "Hari": hari_indo, "rata": [float(daily_avg_s[h]) for h in hari_order]})
                max_h_val = float(df_h["rata"].max() or 0.0)
                bar_colors = [
                    P["peak_green"] if (max_h_val > 0 and float(v) == max_h_val) else P["accent"]
                    for v in df_h["rata"]
                ]

                fig_h = go.Figure(
                    go.Bar(
                        x=df_h["Hari"],
                        y=df_h["rata"],
                        marker=dict(color=bar_colors, cornerradius=6),
                        hovertemplate="%{x}: Rp%{y:,.0f}/hari<extra></extra>",
                    )
                )
                max_h = max(max_h_val, 1.0)
                ticks_h = [0, max_h * 0.5, max_h]
                fig_h.update_layout(
                    title=dict(text="Rata-rata Harian Sen-Min (Bar Chart)", font=dict(size=13, color=P["text"])),
                    height=265,
                    bargap=0.38,
                    paper_bgcolor=P["card_bg"],
                    plot_bgcolor=P["card_bg"],
                    margin=dict(l=6, r=10, t=36, b=6),
                    xaxis=dict(showgrid=False, tickfont=dict(size=11, color=P["muted"])),
                    yaxis=dict(
                        range=[0, max_h * 1.15],
                        tickvals=ticks_h,
                        ticktext=[singkat_rp(v) for v in ticks_h],
                        gridcolor=P["chart_grid"],
                        tickfont=dict(size=11, color=P["muted"]),
                    ),
                )
                st.plotly_chart(fig_h, use_container_width=True, config={"displayModeBar": False, "responsive": True})

        elif analisis_opt == "Analisis Komposisi Kategori Pengeluaran":
            df_comp = (
                df_ana.groupby("nama_kategori", as_index=False)["total_harga"]
                .sum()
                .sort_values("total_harga", ascending=False)
                .reset_index(drop=True)
            )
            tot_comp = float(df_comp["total_harga"].sum() or 0.0)
            df_comp["persen"] = np.where(tot_comp > 0, (df_comp["total_harga"] / tot_comp) * 100.0, 0.0)

            col_cb, col_cl = st.container(key="ana_row_komp").columns([1.35, 1.0], gap="large", vertical_alignment="center")
            with col_cb:
                max_c = max(float(df_comp["total_harga"].max() or 1.0), 1.0)
                ticks_c = [0, max_c * 0.5, max_c]
                fig_comp = go.Figure(
                    go.Bar(
                        x=df_comp["nama_kategori"],
                        y=df_comp["total_harga"],
                        customdata=[f"{p:.1f}%" for p in df_comp["persen"]],
                        marker=dict(color=P["accent"], cornerradius=8),
                        hovertemplate="%{x}: Rp%{y:,.0f} (%{customdata})<extra></extra>",
                    )
                )
                fig_comp.update_layout(
                    height=265,
                    bargap=0.46,
                    paper_bgcolor=P["card_bg"],
                    plot_bgcolor=P["card_bg"],
                    margin=dict(l=6, r=10, t=16, b=6),
                    xaxis=dict(showgrid=False, type="category", tickfont=dict(size=11.5, color=P["muted"])),
                    yaxis=dict(
                        range=[0, max_c * 1.15],
                        tickvals=ticks_c,
                        ticktext=[singkat_rp(v) for v in ticks_c],
                        gridcolor=P["chart_grid"],
                        tickfont=dict(size=11, color=P["muted"]),
                    ),
                )
                st.plotly_chart(fig_comp, use_container_width=True, config={"displayModeBar": False, "responsive": True})

            with col_cl:
                tag_svg = (
                    f'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="{P["accent"]}" '
                    f'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;">'
                    f'<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/>'
                    f'<line x1="7" y1="7" x2="7.01" y2="7"/>'
                    f'</svg>'
                )
                comp_rows_html = []
                for _, r_c in df_comp.iterrows():
                    kat_nm = r_c["nama_kategori"]
                    pct_str = f"{float(r_c['persen']):.1f}".replace(".", ",")
                    rp_str = rupiah(r_c["total_harga"])
                    comp_rows_html.append(
                        textwrap.dedent(
                            f"""
                            <div class="ll-comp-row">
                                <div style="display:flex;align-items:center;gap:0.6rem;min-width:0;">
                                    {tag_svg}
                                    <span style="font-size:0.86rem;font-weight:500;color:{P['text']};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{kat_nm}</span>
                                </div>
                                <div style="font-size:0.86rem;font-weight:700;color:{P['text']};white-space:nowrap;">
                                    {pct_str}% · {rp_str}
                                </div>
                            </div>
                            """
                        ).strip()
                    )
                st.markdown(f"<div>{''.join(comp_rows_html)}</div>", unsafe_allow_html=True)

        else:
            if reg_ctx is None:
                st.info("Belum ada data item dengan harga satuan valid untuk dianalisis.")
            else:
                col_reg_chart, col_rec = st.container(key="ana_row_reg").columns([1.45, 1.0], gap="large", vertical_alignment="center")
                with col_reg_chart:
                    y_all = np.concatenate([reg_ctx["y_vals"], reg_ctx["y_pred"]])
                    y_min_v = float(np.min(y_all))
                    y_max_v = float(np.max(y_all))
                    if y_max_v == y_min_v:
                        step_r = max(1000.0, round((y_max_v * 0.12) / 1000.0) * 1000.0)
                        y_mid = round(y_max_v / 500.0) * 500.0
                        y_low = max(0.0, y_mid - step_r)
                        y_high = y_mid + step_r
                    else:
                        span = y_max_v - y_min_v
                        pad_r = max(span * 0.25, y_max_v * 0.05)
                        y_low = max(0.0, np.floor((y_min_v - pad_r) / 1000.0) * 1000.0)
                        y_high = np.ceil((y_max_v + pad_r) / 1000.0) * 1000.0
                        y_mid = round(((y_low + y_high) / 2.0) / 500.0) * 500.0
                    ticks_r = [y_low, y_mid, y_high]

                    fig_r = go.Figure()
                    fig_r.add_trace(
                        go.Scatter(
                            x=reg_ctx["x_labels"],
                            y=reg_ctx["y_vals"],
                            customdata=reg_ctx["hover_labels"],
                            mode="markers",
                            name="Harga Aktual",
                            marker=dict(
                                size=10,
                                color=P["accent"],
                                line=dict(color=P["card_bg"], width=1.6),
                            ),
                            hovertemplate="%{customdata}: Rp%{y:,.0f}<extra></extra>",
                        )
                    )
                    fig_r.add_trace(
                        go.Scatter(
                            x=reg_ctx["x_labels"],
                            y=reg_ctx["y_pred"],
                            customdata=reg_ctx["hover_labels"],
                            mode="lines",
                            name="Regresi Linear",
                            line=dict(color="#B91C1C", width=2.4, dash="dash", shape="linear"),
                            hovertemplate="Tren %{customdata}: Rp%{y:,.0f}<extra></extra>",
                        )
                    )
                    fig_r.update_layout(
                        height=255,
                        paper_bgcolor=P["card_bg"],
                        plot_bgcolor=P["card_bg"],
                        showlegend=False,
                        margin=dict(l=6, r=10, t=12, b=6),
                        xaxis=dict(
                            showgrid=False,
                            type="category",
                            tickfont=dict(size=11, color=P["muted"]),
                        ),
                        yaxis=dict(
                            range=[y_low - (y_high - y_low) * 0.08, y_high + (y_high - y_low) * 0.08],
                            tickvals=ticks_r,
                            ticktext=[singkat_axis_rp(v) for v in ticks_r],
                            gridcolor=P["chart_grid"],
                            tickfont=dict(size=11, color=P["muted"]),
                        ),
                    )
                    st.plotly_chart(fig_r, use_container_width=True, config={"displayModeBar": False, "responsive": True})

                with col_rec:
                    nama_rec = reg_ctx["item"]
                    kat_rec = reg_ctx["kategori"]
                    pct_rec = reg_ctx["persen_ubah"]
                    slope_rec = reg_ctx["slope_bln"]
                    h_akhir_fmt = rupiah(reg_ctx["harga_akhir"])
                    rata_fmt = rupiah(reg_ctx["rata_harga"])
                    total_spend_fmt = rupiah(reg_ctx["total_spend"])
                    jml_tx_rec = reg_ctx["jml_tx"]
                    jml_toko_rec = reg_ctx["jml_toko"]

                    if pct_rec >= 0.1 or (abs(pct_rec) < 0.1 and slope_rec >= 1.0):
                        arah_tren = "naik"
                        arah_lbl = f"naik +{abs(pct_rec):.1f}%"
                    elif pct_rec <= -0.1 or (abs(pct_rec) < 0.1 and slope_rec <= -1.0):
                        arah_tren = "turun"
                        arah_lbl = f"turun {abs(pct_rec):.1f}%"
                    else:
                        arah_tren = "stabil"
                        arah_lbl = "stabil"

                    if kat_rec == "Operasional":
                        if arah_tren == "naik":
                            rec_bullets = [
                                f"Biaya <strong>{nama_rec}</strong> {arah_lbl} ke <strong>{h_akhir_fmt}</strong> ({reg_ctx['rentang_bln_lbl']}); evaluasi jadwal pemakaian.",
                                "Tetapkan batas anggaran operasional bulanan dan kurangi pemborosan di luar jam produksi.",
                                f"Audit biaya per batch produksi (total <strong>{total_spend_fmt}</strong>, {jml_tx_rec} transaksi).",
                            ]
                        elif arah_tren == "turun":
                            rec_bullets = [
                                f"Biaya <strong>{nama_rec}</strong> {arah_lbl} ke <strong>{h_akhir_fmt}</strong> ({reg_ctx['rentang_bln_lbl']}); pertahankan pola efisiensi ini.",
                                "Alokasikan selisih penghematan untuk dana cadangan perawatan alat produksi.",
                                f"Pantau konsistensi anggaran operasional tiap bulan (total <strong>{total_spend_fmt}</strong>).",
                            ]
                        else:
                            rec_bullets = [
                                f"Biaya <strong>{nama_rec}</strong> {arah_lbl} di <strong>{h_akhir_fmt}</strong> ({jml_tx_rec} transaksi, {reg_ctx['rentang_bln_lbl']}).",
                                "Pertahankan jadwal produksi rutin agar pemakaian energi/operasional tetap efisien.",
                                f"Review batas anggaran operasional bulanan (total <strong>{total_spend_fmt}</strong>).",
                            ]
                    elif kat_rec == "Kemasan":
                        if arah_tren == "naik":
                            rec_bullets = [
                                f"Harga <strong>{nama_rec}</strong> {arah_lbl} ke <strong>{h_akhir_fmt}</strong> ({reg_ctx['rentang_bln_lbl']}); negosiasikan harga grosir.",
                                f"Bandingkan minimal {max(jml_toko_rec, 2)} supplier kemasan atau pertimbangkan pembelian per karton/dus.",
                                f"Evaluasi porsi biaya kemasan terhadap harga jual (total <strong>{total_spend_fmt}</strong>).",
                            ]
                        elif arah_tren == "turun":
                            rec_bullets = [
                                f"Harga <strong>{nama_rec}</strong> {arah_lbl} ke <strong>{h_akhir_fmt}</strong> ({reg_ctx['rentang_bln_lbl']}); amankan stok secukupnya.",
                                f"Bandingkan penawaran {max(jml_toko_rec, 2)} supplier di bawah rata-rata <strong>{rata_fmt}</strong>.",
                                f"Pantau kualitas bahan kemasan dan review margin tiap bulan (total <strong>{total_spend_fmt}</strong>).",
                            ]
                        else:
                            rec_bullets = [
                                f"Harga <strong>{nama_rec}</strong> {arah_lbl} di <strong>{h_akhir_fmt}</strong> ({jml_tx_rec} transaksi, {reg_ctx['rentang_bln_lbl']}).",
                                "Pertahankan supplier aktif dan cek opsi diskon pembelian volume besar.",
                                f"Review efisiensi stok kemasan bulanan (total <strong>{total_spend_fmt}</strong>).",
                            ]
                    else:
                        if arah_tren == "naik":
                            rec_bullets = [
                                f"Harga <strong>{nama_rec}</strong> {arah_lbl} ke <strong>{h_akhir_fmt}</strong> ({reg_ctx['rentang_bln_lbl']}); kunci harga dengan pemasok tetap.",
                                f"Evaluasi harga jual Lapis Labu atau sesuaikan porsi resep (tren {reg_ctx['slope_hdr_lbl']}).",
                                f"Review HPP per resep setiap 2 minggu (total belanja <strong>{total_spend_fmt}</strong>).",
                            ]
                        elif arah_tren == "turun":
                            rec_bullets = [
                                f"Harga <strong>{nama_rec}</strong> {arah_lbl} ke <strong>{h_akhir_fmt}</strong> ({reg_ctx['rentang_bln_lbl']}); manfaatkan untuk stok terukur.",
                                f"Bandingkan penawaran {max(jml_toko_rec, 2)} pemasok di bawah rata-rata <strong>{rata_fmt}</strong>.",
                                f"Review HPP per resep setiap bulan (total belanja <strong>{total_spend_fmt}</strong>).",
                            ]
                        else:
                            rec_bullets = [
                                f"Harga <strong>{nama_rec}</strong> {arah_lbl} di <strong>{h_akhir_fmt}</strong> ({jml_tx_rec} transaksi, {reg_ctx['rentang_bln_lbl']}).",
                                f"Tetap bandingkan harga antar {max(jml_toko_rec, 1)} pemasok sebelum beli jumlah besar.",
                                f"Lanjutkan review HPP bulanan (total belanja <strong>{total_spend_fmt}</strong>).",
                            ]

                    rec_head_col = "#34D399" if st.session_state.dark_mode else "#047857"
                    rec_txt_col = "#D1FAE5" if st.session_state.dark_mode else "#065F46"
                    bullets_html = "".join(f"<li style='margin-bottom:0.45rem;'>{b}</li>" for b in rec_bullets)

                    with st.container(border=True, key="card_rekomendasi"):
                        st.markdown(
                            textwrap.dedent(
                                f"""
                                <div style="font-size:0.78rem;font-weight:700;color:{rec_head_col};letter-spacing:0.04em;margin-bottom:0.55rem;">REKOMENDASI</div>
                                <ul style="margin:0 0 0.2rem 1.1rem;padding:0;font-size:0.83rem;line-height:1.5;color:{rec_txt_col};">
                                    {bullets_html}
                                </ul>
                                """
                            ).strip(),
                            unsafe_allow_html=True,
                        )
    else:
        hari_puncak_lbl = "-"
        if not df_ana.empty and float(daily_avg_s.max() or 0.0) > 0:
            hari_puncak_lbl = hari_indo[int(np.argmax(daily_avg_s.values))]

        total_ana_rp = float(df_ana["total_harga"].sum()) if not df_ana.empty else 0.0
        ringkas_txt = (
            f"Ringkasan ({periode_opt}): total pengeluaran <strong>{rupiah(total_ana_rp)}</strong> "
            f"(minggu aktif <strong>{rupiah(total_minggu)}</strong>), puncak rata-rata harian di hari <strong>{hari_puncak_lbl}</strong>."
            if not df_ana.empty
            else "Belum ada data pada filter aktif. Klik tombol <strong>Lihat Detail Grafik</strong> di kanan atas untuk membuka kembali tampilan grafik."
        )
        st.markdown(
            f"<div class='ll-summary-box'>{ringkas_txt}</div>",
            unsafe_allow_html=True,
        )


# ==============================================================================
# 10. DETEKSI ANOMALI & TRACK RECORD PENGELUARAN TERBARU
# ==============================================================================
st.markdown("<div style='height:14px;'></div>", unsafe_allow_html=True)

st.markdown(
    f"""
    <style>
        .st-key-card_anomali .ll-card-hdr,
        .st-key-card_track_record .ll-card-hdr {{
            display: flex !important;
            flex-direction: column !important;
            justify-content: center !important;
            margin: 0 !important;
            min-height: 0 !important;
        }}
        .st-key-card_anomali h3.ll-card-title,
        .st-key-card_track_record h3.ll-card-title {{
            font-size: 1.125rem !important;
            font-weight: 700 !important;
            line-height: 1.3 !important;
            margin: 0 !important;
            padding: 0 !important;
            white-space: normal !important;
            overflow: visible !important;
            word-break: normal !important;
        }}
        .st-key-card_anomali h3.ll-card-title a,
        .st-key-card_track_record h3.ll-card-title a {{
            display: none !important;
        }}
        .st-key-card_anomali .ll-card-sub,
        .st-key-card_track_record .ll-card-sub {{
            font-size: 0.8125rem !important;
            line-height: 1.4 !important;
            margin: 4px 0 8px 0 !important;
            white-space: normal !important;
        }}
        .st-key-prev_anom button,
        .st-key-next_anom button,
        .st-key-track_to_laporan button {{
            min-height: 40px !important;
            height: 40px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
        }}
        .st-key-anomaly_page_input div[data-baseweb="input"],
        .st-key-anomaly_page_input div[data-baseweb="base-input"] {{
            height: 40px !important;
            min-height: 40px !important;
        }}
        .st-key-anomaly_page_input [data-testid="InputInstructions"] {{
            display: none !important;
        }}

        /* ---------- DESKTOP ( >= 1025px ) ---------- */
        @media (min-width: 1025px) {{
            {_HB}:has(> {_COL} .st-key-card_anomali) {{
                align-items: stretch !important;
            }}
            {_COL}:has(.st-key-card_anomali),
            {_COL}:has(.st-key-card_track_record) {{
                display: flex !important;
                flex-direction: column !important;
            }}
            {_COL}:has(.st-key-card_anomali) > div,
            {_COL}:has(.st-key-card_track_record) > div {{
                flex: 1 1 auto !important;
            }}
            .st-key-card_anomali,
            .st-key-card_track_record {{
                height: 100% !important;
                box-sizing: border-box !important;
            }}

            .st-key-hdr_anom,
            .st-key-hdr_track {{
                height: 96px !important;
                min-height: 96px !important;
                display: flex !important;
                flex-direction: column !important;
                justify-content: center !important;
                gap: 0 !important;
            }}
            .st-key-hdr_anom {_HB} {{
                height: 96px !important;
                align-items: center !important;
            }}

            .st-key-card_anomali .ll-card-list,
            .st-key-card_track_record .ll-card-list {{
                height: 420px !important;
                min-height: 420px !important;
                max-height: 420px !important;
                flex: 0 0 420px !important;
                overflow: hidden !important;
                display: flex !important;
                flex-direction: column !important;
                justify-content: space-between !important;
                margin: 0.5rem 0 0.75rem 0 !important;
            }}
            .st-key-card_anomali .ll-anom-row {{
                height: 105px !important;
                min-height: 105px !important;
                max-height: 105px !important;
                flex: 1 1 0 !important;
                box-sizing: border-box !important;
            }}
            .st-key-card_track_record .ll-tx-row {{
                height: 84px !important;
                min-height: 84px !important;
                max-height: 84px !important;
                flex: 1 1 0 !important;
                box-sizing: border-box !important;
            }}

            .st-key-foot_anom,
            .st-key-foot_track {{
                height: 42px !important;
                min-height: 42px !important;
                max-height: 42px !important;
                overflow: visible !important;
                display: flex !important;
                flex-direction: column !important;
                justify-content: center !important;
                gap: 0 !important;
            }}
            .st-key-foot_anom {_HB},
            .st-key-foot_track {_HB} {{
                height: 42px !important;
                align-items: center !important;
            }}
        }}

        /* ---------- iPad & MOBILE ( <= 1024px ) ---------- */
        @media (max-width: 1024px) {{
            .st-key-card_anomali .ll-card-list,
            .st-key-card_track_record .ll-card-list {{
                height: auto !important;
                min-height: 160px !important;
                max-height: none !important;
                flex: none !important;
                margin: 0.5rem 0 0.65rem 0 !important;
            }}
            .st-key-card_anomali .ll-anom-row,
            .st-key-card_track_record .ll-tx-row {{
                height: auto !important;
                min-height: 66px !important;
                max-height: none !important;
                flex: none !important;
                padding: 0.7rem 0 !important;
            }}
            .st-key-foot_anom {_HB},
            .st-key-foot_track {_HB} {{
                align-items: center !important;
            }}
        }}
    </style>
    """,
    unsafe_allow_html=True,
)

data_anom_ok = isinstance(data_anom, dict) and data_anom.get("status") == "success" and not using_uploaded and sel_bulan_beranda == "Semua Bulan"
daftar_verif = data_anom.get("daftar_perlu_verifikasi", []) if data_anom_ok else []
df_v_all = bersihkan_anomali_df(daftar_verif, df_beranda, api_ok=data_anom_ok)
anom_sumber_lbl = f"bulan {sel_bulan_beranda}" if sel_bulan_beranda != "Semua Bulan" else (sumber_data if using_uploaded else ("database" if data_anom_ok else "data aktif"))

TITLE_STYLE = f"font-size:1.125rem;font-weight:700;margin:0;padding:0;line-height:1.3;color:{P['text']};"
SUB_STYLE = f"font-size:0.8125rem;margin:4px 0 8px 0;line-height:1.4;color:{P['muted']};"

with st.container(key="row_anom_track"):
    col_anom, col_track = st.columns(2, gap="large")

    # ======================= CARD KIRI: ANOMALI =======================
    with col_anom:
        with st.container(border=True, key="card_anomali"):
            filter_ano = st.session_state.get("filter_ano", "Semua Temuan")
            df_v_filt = df_v_all.copy()
            if not df_v_filt.empty and filter_ano != "Semua Temuan":
                df_v_filt = df_v_filt[df_v_filt["Kategori UI"] == filter_ano].reset_index(drop=True)

            # Satu item mahal yang dibeli berulang tampil sebagai satu kartu + jumlah kemunculan.
            if not df_v_filt.empty:
                df_v_filt = (
                    df_v_filt.groupby(["Kategori UI", "nama_barang", "total_harga"], dropna=False, as_index=False)
                    .agg(tanggal_list=("tanggal_nota", lambda s: sorted({str(v) for v in s}, reverse=True)))
                    .sort_values("tanggal_list", key=lambda s: s.str[0], ascending=False)
                    .reset_index(drop=True)
                )
                df_v_filt["jumlah"] = df_v_filt["tanggal_list"].str.len()

            with st.container(key="hdr_anom"):
                ha, fa = st.columns([2.1, 1.1], vertical_alignment="center")
                with ha:
                    st.markdown(
                        f"<div class='ll-card-hdr' style='margin-bottom:8px;'>"
                        f"<h3 class='ll-card-title' style='{TITLE_STYLE}'>Sistem Peringatan Dini (Deteksi Anomali)</h3>"
                        f"<p class='ll-card-sub' style='{SUB_STYLE}'>{len(df_v_filt)} temuan unik dari {anom_sumber_lbl} perlu ditinjau</p>"
                        f"</div>",
                        unsafe_allow_html=True,
                    )
                with fa:
                    st.selectbox(
                        "Filter Anomali",
                        ["Semua Temuan", "Salah Hitung / Potensi Typo", "Nominal Sangat Tinggi"],
                        key="filter_ano",
                        label_visibility="collapsed",
                        on_change=reset_page,
                    )

            per_page = 4
            total_pages = max(1, (len(df_v_filt) + per_page - 1) // per_page)
            if st.session_state.anomaly_page > total_pages:
                _sync_anom_page_input(total_pages)

            anom_cards_html = []
            if not df_v_filt.empty:
                start_i = (st.session_state.anomaly_page - 1) * per_page
                page_rows = df_v_filt.iloc[start_i : start_i + per_page]

                for _, r in page_rows.iterrows():
                    kat_u = r.get("Kategori UI", "Nominal Sangat Tinggi")
                    judul_a = "Nominal tidak wajar" if kat_u == "Salah Hitung / Potensi Typo" else "Nominal sangat tinggi"
                    nama_b = r.get("nama_barang", "Item")
                    tgl_list = list(r.get("tanggal_list") or [])
                    tgl_a = tgl_list[0] if tgl_list else r.get("tanggal_nota", "")
                    jml_a = int(r.get("jumlah", 1) or 1)
                    if jml_a > 1:
                        tgl_a = f"{tgl_a} · {jml_a}× tercatat"
                    nom_a = rupiah(r.get("total_harga", 0))

                    anom_cards_html.append(
                        textwrap.dedent(
                            f"""
                            <div class="ll-anom-row">
                                <div style="display:flex;gap:0.7rem;align-items:flex-start;min-width:0;">
                                    <div class="ll-anom-icon">!</div>
                                    <div style="min-width:0;">
                                        <div style="font-weight:600;font-size:0.875rem;color:{P['text']};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{judul_a}</div>
                                        <div style="font-size:0.78rem;color:{P['muted']};margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{nama_b}</div>
                                        <div style="font-size:0.72rem;color:{P['muted']};margin-top:2px;">{tgl_a}</div>
                                    </div>
                                </div>
                                <div style="font-weight:700;font-size:0.9rem;color:#DC2626;white-space:nowrap;">{nom_a}</div>
                            </div>
                            """
                        ).strip()
                    )
            else:
                anom_cards_html.append(
                    f"<div style='flex:1;display:flex;align-items:center;justify-content:center;text-align:center;color:{P['muted']};font-size:0.84rem;'>Tidak ada temuan anomali pada filter ini.</div>"
                )

            st.markdown(f"<div class='ll-card-list'>{''.join(anom_cards_html)}</div>", unsafe_allow_html=True)

            with st.container(key="foot_anom"):
                p1, p2_in, p2_tot, p3 = st.columns([1.0, 0.75, 0.65, 1.0], gap="small", vertical_alignment="center")
                with p1:
                    st.button(
                        "‹",
                        key="prev_anom",
                        on_click=prev_page,
                        disabled=(df_v_filt.empty or st.session_state.anomaly_page <= 1),
                        use_container_width=True,
                    )
                with p2_in:
                    st.text_input(
                        "Nomor halaman",
                        key="anomaly_page_input",
                        label_visibility="collapsed",
                        disabled=df_v_filt.empty,
                        on_change=on_anom_page_text_change,
                    )
                with p2_tot:
                    st.markdown(
                        f"<div style='height:40px;display:flex;align-items:center;font-size:0.82rem;color:{P['muted']};white-space:nowrap;'>/ {total_pages}</div>",
                        unsafe_allow_html=True,
                    )
                with p3:
                    st.button(
                        "›",
                        key="next_anom",
                        on_click=next_page,
                        disabled=(df_v_filt.empty or st.session_state.anomaly_page >= total_pages),
                        use_container_width=True,
                    )

    # ======================= CARD KANAN: TRACK RECORD =======================
    with col_track:
        with st.container(border=True, key="card_track_record"):
            with st.container(key="hdr_track"):
                st.markdown(
                    f"<div class='ll-card-hdr' style='margin-bottom:8px;'>"
                    f"<h3 class='ll-card-title' style='{TITLE_STYLE}'>Track Record Pengeluaran Terbaru</h3>"
                    f"<p class='ll-card-sub' style='{SUB_STYLE}'>{len(latest_tx) if not latest_tx.empty else 0} pencatatan terakhir</p>"
                    f"</div>",
                    unsafe_allow_html=True,
                )

            tx_rows_html = []
            if not latest_tx.empty:
                for _, tx in latest_tx.iterrows():
                    qty_lbl = format_qty(tx.get("jumlah", 1))
                    toko_lbl = tx.get("nama_toko", "Toko UMKM")
                    tgl_lbl = (
                        tx["tanggal_nota"].strftime("%d %b %Y")
                        if isinstance(tx.get("tanggal_nota"), pd.Timestamp)
                        else str(tx.get("tanggal_nota", ""))
                    )
                    nom_lbl = rupiah(tx.get("total_harga", 0))

                    tx_rows_html.append(
                        textwrap.dedent(
                            f"""
                            <div class="ll-tx-row">
                                <div style="display:flex;align-items:center;gap:0.65rem;min-width:0;">
                                    <span class="ll-qty-badge">{qty_lbl}</span>
                                    <div style="min-width:0;">
                                        <div style="font-weight:600;font-size:0.875rem;color:{P['text']};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{toko_lbl}</div>
                                        <div style="font-size:0.74rem;color:{P['muted']};">{tgl_lbl}</div>
                                    </div>
                                </div>
                                <div style="font-weight:700;font-size:0.88rem;color:{P['text']};white-space:nowrap;">{nom_lbl}</div>
                            </div>
                            """
                        ).strip()
                    )
            else:
                tx_rows_html.append(
                    f"<div style='flex:1;display:flex;align-items:center;justify-content:center;text-align:center;color:{P['muted']};font-size:0.84rem;'>Belum ada transaksi.</div>"
                )

            st.markdown(f"<div class='ll-card-list'>{''.join(tx_rows_html)}</div>", unsafe_allow_html=True)

            with st.container(key="foot_track"):
                foot_l, foot_r = st.columns([1.95, 1.15], vertical_alignment="center")
                with foot_l:
                    st.markdown(
                        f"<div style='min-height:40px;display:flex;align-items:center;flex-wrap:wrap;font-size:0.8rem;color:{P['muted']};'>"
                        f"Total {len(latest_tx) if not latest_tx.empty else 0} transaksi terakhir: "
                        f"<strong style='color:{P['text']};margin-left:4px;'>{rupiah(total_5_tx)}</strong></div>",
                        unsafe_allow_html=True,
                    )
                with foot_r:
                    st.button(
                        "Lihat Laporan →",
                        key="track_to_laporan",
                        type="primary",
                        on_click=buka_halaman_laporan,
                        use_container_width=True,
                    )

# ==============================================================================
# 11. PERBAIKAN TAMPILAN (MENYATU DENGAN REACT, JARAK, PAGINATION, TOMBOL)
# ==============================================================================
_skema = "dark" if st.session_state.dark_mode else "light"
st.markdown(
    f"""
    <style>
        /* 1) Wadah <style> tidak memakan jarak -> konten naik mepet ke atas */
        [data-testid="stElementContainer"]:has(style) {{
            display: none !important;
        }}

        /* 2) Latar transparan -> menyatu dengan background aplikasi React */
        html, body, .stApp, [data-testid="stApp"], [data-testid="stAppViewContainer"],
        [data-testid="stMain"], [data-testid="stMainBlockContainer"] {{
            background: transparent !important;
            color-scheme: {_skema} !important;
        }}

        /* 2b) Komponen autorefresh tidak menyisakan ruang kosong di atas banner */
        [class*="st-key-auto_refresh"],
        [class*="st-key-auto_r"],
        div[data-testid="stElementContainer"]:has(iframe[title="streamlit_autorefresh.streamlit_autorefresh"]) {{
            display: none !important;
            height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
        }}

        /* 2c) Tanpa efek pudar/kedip saat autorefresh: konten lama dibiarkan penuh */
        [data-stale="true"],
        [data-stale="true"] * {{
            opacity: 1 !important;
            transition: none !important;
            animation: none !important;
        }}
        [data-testid="stSkeleton"],
        [data-testid="stSkeletonText"],
        [data-testid="stSkeletonCode"],
        .stSkeleton,
        [data-testid="stAppSkeleton"] {{
            display: none !important;
            visibility: hidden !important;
        }}
        [data-testid="stSpinner"],
        .stSpinner {{
            display: none !important;
        }}

        /* 3) Konten selebar area dashboard, jarak atas & samping tipis */
        .block-container,
        [data-testid="stMainBlockContainer"] {{
            max-width: 100% !important;
            padding-top: 0 !important;
            padding-left: 0.25rem !important;
            padding-right: 0.25rem !important;
        }}

        /* 4) Teks di dalam SEMUA tombol selalu di tengah (Lihat Laporan, panah, dll) */
        [data-testid="stMain"] button [data-testid="stMarkdownContainer"],
        [data-testid="stMain"] button p {{
            margin: 0 !important;
            padding: 0 !important;
            line-height: 1.2 !important;
        }}
        .st-key-foot_anom [data-testid="stMarkdownContainer"],
        .st-key-foot_track [data-testid="stMarkdownContainer"] {{
            margin: 0 !important;
        }}

        /* 5) Pagination anomali: grup rapi di tengah  [‹] [ 1 ] / 14 [›] */
        {_row('foot_anom')} {{
            flex-wrap: nowrap !important;
            justify-content: center !important;
            align-items: center !important;
            gap: 0.5rem !important;
        }}
        {_col('foot_anom', 1)}, {_col('foot_anom', 4)} {{
            flex: 0 0 44px !important; width: 44px !important; min-width: 44px !important; max-width: 44px !important;
        }}
        {_col('foot_anom', 2)} {{
            flex: 0 0 64px !important; width: 64px !important; min-width: 64px !important; max-width: 64px !important;
        }}
        {_col('foot_anom', 3)} {{
            flex: 0 0 auto !important; width: auto !important; min-width: 0 !important; max-width: none !important;
        }}
        .st-key-prev_anom button,
        .st-key-next_anom button {{
            width: 44px !important;
            height: 40px !important;
            min-height: 40px !important;
            padding: 0 !important;
            border-radius: 10px !important;
            font-size: 1.15rem !important;
            font-weight: 600 !important;
        }}
        .st-key-anomaly_page_input input {{
            text-align: center !important;
            border-radius: 10px !important;
        }}

        /* 6) Desktop: baris anomali/transaksi tersusun dari atas, tidak berjauhan */
        @media (min-width: 1025px) {{
            .st-key-card_anomali .ll-card-list,
            .st-key-card_track_record .ll-card-list {{
                justify-content: flex-start !important;
            }}
            .st-key-card_anomali .ll-anom-row {{
                flex: 0 0 105px !important;
            }}
            .st-key-card_track_record .ll-tx-row {{
                flex: 0 0 84px !important;
            }}
        }}
    </style>
    """,
    unsafe_allow_html=True,
)