import { Flame, Package, Tag, Wheat } from 'lucide-react'

const ICONS = { 'Bahan baku': Wheat, Kemasan: Package, Operasional: Flame }

export default function CategoryIcon({ category, className = 'h-5 w-5' }) {
    const Icon = ICONS[category] ?? Tag
    return <Icon className={className} aria-hidden />
}