import { Flame, Package, Tag, Wheat } from 'lucide-react'

const ICONS = {
    'bahan baku': Wheat,
    kemasan: Package,
    operasional: Flame,
}

export default function CategoryIcon({ category, className = 'h-5 w-5' }) {
    const key = String(category ?? '').trim().toLowerCase()
    const Icon = ICONS[key] ?? Tag
    return <Icon className={className} aria-hidden />
}