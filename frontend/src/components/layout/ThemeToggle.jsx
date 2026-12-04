import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme()
    const isDark = theme === 'dark'
    const label = isDark ? 'Mode Terang' : 'Mode Gelap'

    return (
        <div className="group relative inline-flex">
            <button
                type="button"
                onClick={toggleTheme}
                aria-label={label}
                className="grid h-10 w-10 place-items-center rounded-full bg-white text-charcoal shadow-sm ring-1 ring-black/5 transition hover:bg-cream dark:bg-charcoal-card dark:text-cream dark:ring-white/10 dark:hover:bg-charcoal"
            >
                {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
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