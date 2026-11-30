import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import brandLogo from '../../assets/logo.jpeg';

export default function SplashScreen({ onFinish, duration = 3000 }) {
    const [isExiting, setIsExiting] = useState(false);
    const [textHalfWidth, setTextHalfWidth] = useState(64);
    const textRef = useRef(null);

    useLayoutEffect(() => {
        const updateOffset = () => {
            if (!textRef.current) return;
            const width = textRef.current.getBoundingClientRect().width;
            setTextHalfWidth(Math.round(width / 2));
        };

        updateOffset();

        const observer = new ResizeObserver(updateOffset);
        if (textRef.current) {
            observer.observe(textRef.current);
        }
        window.addEventListener('resize', updateOffset);

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', updateOffset);
        };
    }, []);

    useEffect(() => {
        const exitTimer = setTimeout(() => {
            setIsExiting(true);
        }, Math.max(duration - 450, 800));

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
            style={{ '--splash-start-x': `${textHalfWidth}px` }}
            className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-cream px-4 text-charcoal transition-all duration-500 ease-out sm:px-6 dark:bg-charcoal dark:text-cream ${isExiting ? 'pointer-events-none scale-[1.02] opacity-0' : 'scale-100 opacity-100'
                }`}
        >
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
                style={{
                    animation: `splashMoveLeft ${duration * 0.72}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
                }}
                className="relative z-10 flex items-center"
            >
                {/* Kolom Logo + Bayangan Hitam (Hanya Saat Muncul & Memantul) */}
                <div className="relative flex h-28 w-28 shrink-0 items-center justify-center sm:h-36 sm:w-36">
                    <div
                        aria-hidden="true"
                        style={{
                            left: '50%',
                            top: '50%',
                            animation: `splashShadowBounceOut ${duration * 0.65}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
                        }}
                        className="pointer-events-none absolute h-5 w-24 rounded-full bg-black/65 blur-[2px] sm:h-6 sm:w-28 dark:bg-black/80"
                    />

                    <div
                        style={{
                            animation: `splashLogoUpBounce ${duration * 0.65}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
                        }}
                        className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-white p-1.5 shadow-[0_14px_32px_-8px_rgba(0,0,0,0.22)] ring-2 ring-pumpkin/35 sm:h-32 sm:w-32 dark:bg-charcoal-card"
                    >
                        <img
                            src={brandLogo}
                            alt="Lapis Labu Samarinda"
                            className="h-full w-full rounded-full object-contain"
                        />
                    </div>
                </div>

                {/* Teks Besar di Kanan Logo: Muncul Setelah Logo Berhenti di Kiri */}
                <div
                    ref={textRef}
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