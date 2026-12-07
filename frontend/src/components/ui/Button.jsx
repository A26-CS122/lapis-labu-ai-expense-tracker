import { Link } from 'react-router-dom'
import Spinner from './Spinner'

const BASE =
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60'

const VARIANTS = {
    primary: 'bg-pumpkin text-white shadow hover:brightness-95',
    secondary:
        'bg-white text-charcoal ring-1 ring-black/10 hover:bg-cream dark:bg-charcoal-card dark:text-cream dark:ring-white/10 dark:hover:bg-charcoal',
    outline: 'bg-white text-pumpkin ring-1 ring-pumpkin hover:bg-pumpkin/5 dark:bg-charcoal-card',
    danger: 'bg-danger text-white hover:brightness-95',
    dangerOutline: 'bg-white text-danger ring-1 ring-danger hover:bg-danger/5 dark:bg-charcoal-card',
    dangerSoft: 'bg-danger/10 text-danger hover:bg-danger/15',
}

export default function Button({
    variant = 'primary',
    loading = false,
    disabled = false,
    className = '',
    type = 'button',
    children,
    ...props
}) {
    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={`${BASE} ${VARIANTS[variant]} ${className}`}
            {...props}
        >
            {loading && <Spinner className="h-4 w-4" />}
            {children}
        </button>
    )
}

export function LinkButton({ to, variant = 'primary', className = '', children, ...props }) {
    return (
        <Link to={to} className={`${BASE} ${VARIANTS[variant]} ${className}`} {...props}>
            {children}
        </Link>
    )
}