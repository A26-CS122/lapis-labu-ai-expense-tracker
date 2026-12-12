import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme()
    const isDark = theme === 'dark'
    const label = isDark ? 'Mode Gelap' : 'Mode Terang'

    return (
        <div className="group relative inline-flex">
            <button
                type="button"
                role="switch"
                aria-checked={isDark}
                onClick={toggleTheme}
                aria-label={label}
                className="relative flex h-9 w-16 items-center justify-between rounded-full bg-cream p-1 shadow-sm ring-1 ring-black/10 transition-colors duration-300 hover:ring-pumpkin/40 dark:bg-charcoal-card dark:ring-white/15 dark:hover:ring-pumpkin/50"
            >
                <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-1 left-1 h-7 w-7 rounded-full bg-pumpkin shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isDark ? 'translate-x-7' : 'translate-x-0'}`}
                />

                <span
                    aria-hidden="true"
                    className={`relative z-10 grid h-7 w-7 place-items-center rounded-full transition-all duration-300 ${!isDark
                        ? 'scale-105 text-white'
                        : 'text-neutral-400 hover:text-cream dark:text-neutral-400'
                        }`}
                >
                    <Sun className="h-3.5 w-3.5" />
                </span>

                <span
                    aria-hidden="true"
                    className={`relative z-10 grid h-7 w-7 place-items-center rounded-full transition-all duration-300 ${isDark
                        ? 'scale-105 text-white'
                        : 'text-neutral-500 hover:text-charcoal'
                        }`}
                >
                    <Moon className="h-3.5 w-3.5" />
                </span>
            </button>

            <span
                role="tooltip"
                className="pointer-events-none absolute top-full right-0 mt-1.5 whitespace-nowrap rounded-lg bg-charcoal px-2.5 py-1 text-[11px] font-medium text-cream opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 dark:bg-cream dark:text-charcoal"
            >
                {label}
            </span>
        </div>
    )
}