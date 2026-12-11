import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import brandLogo from '../../assets/logo.jpeg';

export default function SplashScreen({ onFinish, duration = 3000 }) {
    const [isExiting, setIsExiting] = useState(false);
    const [centerOffsetPx, setCenterOffsetPx] = useState(64);
    const groupRef = useRef(null);
    const logoColRef = useRef(null);

    useLayoutEffect(() => {
        const measureCenterOffset = () => {
            if (!groupRef.current || !logoColRef.current) return;
            const groupRect = groupRef.current.getBoundingClientRect();
            const logoRect = logoColRef.current.getBoundingClientRect();

            // Jarak dari pusat seluruh grup ke pusat lingkaran logo
            const groupCenterX = groupRect.left + groupRect.width / 2;
            const logoCenterX = logoRect.left + logoRect.width / 2;
            const deltaToCenterLogo = Math.round(groupCenterX - logoCenterX);

            setCenterOffsetPx(deltaToCenterLogo);
        };

        measureCenterOffset();

        const observer = new ResizeObserver(measureCenterOffset);
        if (groupRef.current) observer.observe(groupRef.current);
        if (logoColRef.current) observer.observe(logoColRef.current);
        window.addEventListener('resize', measureCenterOffset);

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', measureCenterOffset);
        };
    }, []);

    useEffect(() => {
        const exitDurationMs = 520;
        const exitTimer = setTimeout(() => {
            setIsExiting(true);
        }, Math.max(duration - exitDurationMs, 800));

        const finishTimer = setTimeout(() => {
            onFinish?.();
        }, duration);

        return () => {
            clearTimeout(exitTimer);
            clearTimeout(finishTimer);
        };
    }, [duration, onFinish]);

    return (
        <div
            role="status"
            aria-label="Memuat Lapis Labu Samarinda"
            style={{ '--splash-start-x': `${centerOffsetPx}px` }}
            className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-linear-to-br from-cream via-[#FFF4E2] to-[#FCE4C4] px-4 text-charcoal shadow-[12px_0_32px_rgba(0,0,0,0.12)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-6 dark:from-charcoal dark:via-[#231E1A] dark:to-[#2C241E] dark:text-cream ${isExiting ? 'pointer-events-none -translate-x-full' : 'translate-x-0'
                }`}
        >
            {/* Aksen latar halus: cahaya hangat & lengkungan tipis di sudut */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-pumpkin/12 blur-3xl sm:h-96 sm:w-96 dark:bg-pumpkin/10" />
                <div className="absolute -bottom-28 -right-24 h-80 w-80 rounded-full bg-amber-300/20 blur-3xl sm:h-104 sm:w-104 dark:bg-pumpkin/5" />

                <svg
                    viewBox="0 0 1440 320"
                    preserveAspectRatio="none"
                    className="absolute -left-10 -top-10 h-44 w-[115%] -rotate-3 opacity-35 sm:h-56 dark:opacity-15"
                >
                    <path
                        d="M0,120 C360,210 780,30 1440,140 L1440,0 L0,0 Z"
                        className="fill-pumpkin/15"
                    />
                </svg>

                <svg
                    viewBox="0 0 1440 320"
                    preserveAspectRatio="none"
                    className="absolute -bottom-8 -right-8 h-40 w-[115%] rotate-2 opacity-35 sm:h-52 dark:opacity-15"
                >
                    <path
                        d="M0,210 C460,90 980,270 1440,130 L1440,320 L0,320 Z"
                        className="fill-amber-500/12"
                    />
                </svg>
            </div>

            <style>{`
                /* Bayangan hanya ada saat logo muncul dari bawah & memantul, lalu hilang saat logo bergeser ke kiri */
                @keyframes splashShadowBounceOut {
                    0% {
                        opacity: 0;
                        transform: translate(-50%, 44px) scale(0.45);
                    }
                    14% {
                        opacity: 0.48;
                        transform: translate(-50%, 44px) scale(1);
                    }
                    28% {
                        opacity: 0.22;
                        transform: translate(-50%, 44px) scale(1.22);
                    }
                    42% {
                        opacity: 0.56;
                        transform: translate(-50%, 44px) scale(0.9);
                    }
                    55% {
                        opacity: 0.28;
                        transform: translate(-50%, 44px) scale(1.12);
                    }
                    66% {
                        opacity: 0.36;
                        transform: translate(-50%, 44px) scale(0.96);
                    }
                    74%, 100% {
                        opacity: 0;
                        transform: translate(-50%, 44px) scale(0.6);
                    }
                }

                @keyframes splashLogoUpBounce {
                    0% {
                        opacity: 0;
                        transform: translateY(52px) scale(0.84);
                    }
                    14% {
                        opacity: 0;
                        transform: translateY(52px) scale(0.84);
                    }
                    28% {
                        opacity: 1;
                        transform: translateY(-32px) scale(0.98, 1.03);
                    }
                    42% {
                        opacity: 1;
                        transform: translateY(2px) scale(1.03, 0.96);
                    }
                    55% {
                        opacity: 1;
                        transform: translateY(-16px) scale(0.99, 1.01);
                    }
                    66% {
                        opacity: 1;
                        transform: translateY(0px) scale(1.01, 0.99);
                    }
                    100% {
                        opacity: 1;
                        transform: translateY(0px) scale(1);
                    }
                }

                @keyframes splashMoveLeft {
                    0%, 66% {
                        transform: translateX(var(--splash-start-x, 64px));
                    }
                    100% {
                        transform: translateX(0px);
                    }
                }

                @keyframes splashTextShow {
                    0%, 76% {
                        opacity: 0;
                        transform: translateX(16px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateX(0px);
                    }
                }

                @keyframes splashAccentGrow {
                    0%, 80% {
                        opacity: 0;
                        transform: scaleX(0);
                    }
                    100% {
                        opacity: 1;
                        transform: scaleX(1);
                    }
                }
            `}</style>

            <div
                ref={groupRef}
                style={{
                    animation: `splashMoveLeft ${duration * 0.72}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
                }}
                className="relative z-10 flex items-center"
            >
                {/* Kolom Logo + Bayangan Hitam (Hanya Saat Muncul & Memantul) */}
                <div
                    ref={logoColRef}
                    className="relative flex h-28 w-28 shrink-0 items-center justify-center sm:h-36 sm:w-36"
                >
                    <div
                        aria-hidden="true"
                        style={{
                            left: '50%',
                            top: '50%',
                            animation: `splashShadowBounceOut ${duration * 0.65}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
                        }}
                        className="pointer-events-none absolute h-5 w-24 rounded-full bg-black/65 blur-[2px] sm:h-6 sm:w-28 dark:bg-black/85"
                    />

                    <div
                        style={{
                            animation: `splashLogoUpBounce ${duration * 0.65}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
                        }}
                        className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-white p-1.5 shadow-[0_14px_32px_-8px_rgba(0,0,0,0.22)] ring-2 ring-pumpkin/35 sm:h-32 sm:w-32 dark:bg-white dark:shadow-[0_14px_32px_-8px_rgba(0,0,0,0.5)] dark:ring-pumpkin/55"
                    >
                        <img
                            src={brandLogo}
                            alt="Lapis Labu Samarinda"
                            className="h-full w-full rounded-full bg-white object-contain"
                        />
                    </div>
                </div>

                {/* Teks Besar di Kanan Logo: Muncul Setelah Logo Berhenti di Kiri */}
                <div
                    style={{
                        animation: `splashTextShow ${duration * 0.82}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
                    }}
                    className="ml-3 shrink-0 text-left sm:ml-6"
                >
                    <p className="text-2xl font-black leading-none tracking-tight text-charcoal sm:text-4xl dark:text-cream">
                        Lapis Labu
                    </p>
                    <p className="mt-1.5 text-xs font-extrabold tracking-[0.24em] text-pumpkin uppercase sm:mt-2 sm:text-base sm:tracking-[0.28em]">
                        Samarinda
                    </p>
                    <div
                        style={{
                            transformOrigin: 'left',
                            animation: `splashAccentGrow ${duration * 0.86}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
                        }}
                        className="mt-2 h-0.5 w-16 rounded-full bg-linear-to-r from-pumpkin to-leaf sm:mt-2.5 sm:h-1 sm:w-20"
                    />
                </div>
            </div>
        </div>
    );
} 